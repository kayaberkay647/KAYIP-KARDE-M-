package com.hakplastik.fiyat;

import java.io.ByteArrayOutputStream;
import java.io.File;
import java.io.FileInputStream;
import java.io.IOException;
import java.io.InputStream;
import java.io.OutputStream;
import java.net.InetSocketAddress;
import java.net.ServerSocket;
import java.net.Socket;
import java.nio.charset.StandardCharsets;
import java.util.concurrent.ExecutorService;

/** Mağaza ağındaki telefonlar arasında liste alışverişi (yalın TCP; sadece perakende verisi). */
final class LanWire {
    static final String KEY = "hakfiyat-7c1e";
    private static final int MAX = 40 * 1024 * 1024;

    interface Source {
        String tarih();
        File file();
    }

    private LanWire() {}

    static ServerSocket serve(final Source src, final ExecutorService pool) throws IOException {
        final ServerSocket ss = new ServerSocket(0);
        Thread t = new Thread(() -> {
            while (!ss.isClosed()) {
                try {
                    final Socket s = ss.accept();
                    pool.execute(() -> handle(s, src));
                } catch (Exception e) {
                    if (ss.isClosed()) return;
                }
            }
        }, "hak-lan-server");
        t.setDaemon(true);
        t.start();
        return ss;
    }

    private static void handle(Socket s, Source src) {
        try (Socket sock = s) {
            sock.setSoTimeout(5000);
            String line = readLine(sock.getInputStream());
            OutputStream out = sock.getOutputStream();
            if (("META " + KEY).equals(line)) {
                out.write((src.tarih() + "\n").getBytes(StandardCharsets.UTF_8));
            } else if (("LISTE " + KEY).equals(line)) {
                File f = src.file();
                if (f.exists()) {
                    try (InputStream in = new FileInputStream(f)) {
                        byte[] b = new byte[65536];
                        int n;
                        while ((n = in.read(b)) > 0) out.write(b, 0, n);
                    }
                }
            }
            out.flush();
        } catch (Exception ignored) {
        }
    }

    private static String readLine(InputStream in) throws IOException {
        StringBuilder sb = new StringBuilder();
        int c;
        while ((c = in.read()) >= 0 && c != '\n') {
            if (sb.length() > 200) break;
            sb.append((char) c);
        }
        return sb.toString().trim();
    }

    private static byte[] ask(String host, int port, String cmd) throws IOException {
        try (Socket s = new Socket()) {
            s.connect(new InetSocketAddress(host, port), 3000);
            s.setSoTimeout(15000);
            s.getOutputStream().write((cmd + " " + KEY + "\n").getBytes(StandardCharsets.UTF_8));
            s.getOutputStream().flush();
            InputStream in = s.getInputStream();
            ByteArrayOutputStream buf = new ByteArrayOutputStream();
            byte[] b = new byte[65536];
            int n;
            while ((n = in.read(b)) > 0) {
                buf.write(b, 0, n);
                if (buf.size() > MAX) throw new IOException("too big");
            }
            return buf.toByteArray();
        }
    }

    static String meta(String host, int port) throws IOException {
        return new String(ask(host, port, "META"), StandardCharsets.UTF_8).trim();
    }

    static String liste(String host, int port) throws IOException {
        return new String(ask(host, port, "LISTE"), StandardCharsets.UTF_8);
    }
}
