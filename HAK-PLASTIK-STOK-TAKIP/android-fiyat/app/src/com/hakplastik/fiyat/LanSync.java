package com.hakplastik.fiyat;

import android.content.Context;
import android.net.nsd.NsdManager;
import android.net.nsd.NsdServiceInfo;
import android.os.Handler;
import android.os.Looper;

import java.io.File;
import java.io.FileOutputStream;
import java.net.ServerSocket;
import java.nio.charset.StandardCharsets;
import java.util.ArrayDeque;
import java.util.Map;
import java.util.UUID;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;

/**
 * Aynı Wi-Fi'daki HAK Fiyat Gör telefonlarını bulur; hangisinde daha yeni liste varsa diğerleri onu alır.
 * Uygulama açıkken çalışır (onResume/onPause).
 */
final class LanSync implements LanWire.Source {
    interface Listener { void onNewList(String text); }

    private static final String TYPE = "_hakfiyat._tcp";
    private static final long POLL_MS = 15000;

    private final Context ctx;
    private final Listener listener;
    private final File file, tarihFile;
    private final ExecutorService pool = Executors.newCachedThreadPool();
    private final Handler main = new Handler(Looper.getMainLooper());
    private final Map<String, String[]> peers = new ConcurrentHashMap<>(); // ad -> {host, port}
    private final Map<String, Integer> fails = new ConcurrentHashMap<>();
    private final ArrayDeque<NsdServiceInfo> resolveQueue = new ArrayDeque<>();
    private final String wantName = "HAK-" + UUID.randomUUID().toString().substring(0, 8);
    private volatile String tarih = "";
    private volatile String myName = "";
    private volatile String fetching = "";
    private boolean resolving, running;
    private ServerSocket server;
    private NsdManager nsd;
    private NsdManager.RegistrationListener reg;
    private NsdManager.DiscoveryListener disc;

    LanSync(Context c, Listener l) {
        ctx = c.getApplicationContext();
        listener = l;
        file = new File(ctx.getFilesDir(), "lan-liste.json");
        tarihFile = new File(ctx.getFilesDir(), "lan-tarih.txt");
        try {
            if (tarihFile.exists() && file.exists()) {
                byte[] b = new byte[(int) Math.min(tarihFile.length(), 200)];
                try (java.io.FileInputStream in = new java.io.FileInputStream(tarihFile)) { int n = in.read(b); tarih = n > 0 ? new String(b, 0, n, StandardCharsets.UTF_8).trim() : ""; }
            }
        } catch (Exception ignored) {
        }
    }

    @Override public String tarih() { return tarih; }
    @Override public File file() { return file; }
    int peerCount() { return peers.size(); }

    /** Bu telefondaki listeyi ağda paylaşılacak şekilde kaydeder. */
    synchronized void publish(String t, String text) {
        try {
            File tmp = new File(ctx.getFilesDir(), "lan-liste.tmp");
            try (FileOutputStream o = new FileOutputStream(tmp)) { o.write(text.getBytes(StandardCharsets.UTF_8)); }
            if (!tmp.renameTo(file)) { file.delete(); tmp.renameTo(file); }
            try (FileOutputStream o = new FileOutputStream(tarihFile)) { o.write(t.getBytes(StandardCharsets.UTF_8)); }
            tarih = t;
        } catch (Exception ignored) {
        }
    }

    void start() {
        if (running) return;
        running = true;
        try {
            server = LanWire.serve(this, pool);
            nsd = (NsdManager) ctx.getSystemService(Context.NSD_SERVICE);
            NsdServiceInfo info = new NsdServiceInfo();
            info.setServiceName(wantName);
            info.setServiceType(TYPE);
            info.setPort(server.getLocalPort());
            reg = new NsdManager.RegistrationListener() {
                @Override public void onServiceRegistered(NsdServiceInfo i) { myName = i.getServiceName(); }
                @Override public void onRegistrationFailed(NsdServiceInfo i, int e) {}
                @Override public void onServiceUnregistered(NsdServiceInfo i) {}
                @Override public void onUnregistrationFailed(NsdServiceInfo i, int e) {}
            };
            nsd.registerService(info, NsdManager.PROTOCOL_DNS_SD, reg);
            disc = new NsdManager.DiscoveryListener() {
                @Override public void onDiscoveryStarted(String t) {}
                @Override public void onDiscoveryStopped(String t) {}
                @Override public void onStartDiscoveryFailed(String t, int e) {}
                @Override public void onStopDiscoveryFailed(String t, int e) {}
                @Override public void onServiceFound(NsdServiceInfo i) {
                    String n = i.getServiceName();
                    if (n == null || n.equals(myName) || n.equals(wantName) || !n.startsWith("HAK-")) return;
                    main.post(() -> { resolveQueue.add(i); nextResolve(); });
                }
                @Override public void onServiceLost(NsdServiceInfo i) { peers.remove(i.getServiceName()); }
            };
            nsd.discoverServices(TYPE, NsdManager.PROTOCOL_DNS_SD, disc);
        } catch (Exception ignored) {
        }
        main.postDelayed(poll, 2000);
    }

    void stop() {
        if (!running) return;
        running = false;
        main.removeCallbacks(poll);
        try { if (nsd != null && disc != null) nsd.stopServiceDiscovery(disc); } catch (Exception ignored) {}
        try { if (nsd != null && reg != null) nsd.unregisterService(reg); } catch (Exception ignored) {}
        try { if (server != null) server.close(); } catch (Exception ignored) {}
        disc = null; reg = null; server = null;
        resolveQueue.clear();
        resolving = false;
        peers.clear();
    }

    @SuppressWarnings("deprecation")
    private void nextResolve() {
        if (resolving || !running || nsd == null) return;
        final NsdServiceInfo i = resolveQueue.poll();
        if (i == null) return;
        resolving = true;
        try {
            nsd.resolveService(i, new NsdManager.ResolveListener() {
                @Override public void onResolveFailed(NsdServiceInfo s, int e) {
                    main.post(() -> { resolving = false; nextResolve(); });
                }
                @Override public void onServiceResolved(NsdServiceInfo s) {
                    if (s.getHost() != null) {
                        final String[] p = {s.getHost().getHostAddress(), String.valueOf(s.getPort())};
                        peers.put(s.getServiceName(), p);
                        fails.remove(s.getServiceName());
                        pool.execute(() -> check(s.getServiceName(), p));
                    }
                    main.post(() -> { resolving = false; nextResolve(); });
                }
            });
        } catch (Exception e) {
            resolving = false;
        }
    }

    private final Runnable poll = new Runnable() {
        @Override public void run() {
            if (!running) return;
            for (Map.Entry<String, String[]> e : peers.entrySet()) {
                final String n = e.getKey();
                final String[] p = e.getValue();
                pool.execute(() -> check(n, p));
            }
            main.postDelayed(this, POLL_MS);
        }
    };

    private void check(String name, String[] p) {
        try {
            int port = Integer.parseInt(p[1]);
            String t = LanWire.meta(p[0], port);
            fails.remove(name);
            if (t.isEmpty() || t.compareTo(tarih) <= 0) return;
            synchronized (this) {
                if (t.equals(fetching)) return;
                fetching = t;
            }
            try {
                String text = LanWire.liste(p[0], port);
                if (text.length() > 20 && running) listener.onNewList(text);
            } finally {
                main.postDelayed(() -> fetching = "", 30000);
            }
        } catch (Exception e) {
            Integer f = fails.get(name);
            int nf = f == null ? 1 : f + 1;
            if (nf >= 4) { peers.remove(name); fails.remove(name); } else fails.put(name, nf);
        }
    }
}
