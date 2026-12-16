package com.univents.security;

import com.univents.exception.ApiException;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Component;

import java.util.ArrayDeque;
import java.util.Deque;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;

/**
 * Simple sliding-window rate limiter to protect auth endpoints against brute-force bursts.
 */
@Component
public class AuthRateLimiter {

    private static final int MAX_ATTEMPTS = 25;
    private static final long WINDOW_MS = 60_000L;

    private final Map<String, Deque<Long>> attemptsByIp = new ConcurrentHashMap<>();

    public void checkAllowed(String clientKey) {
        long now = System.currentTimeMillis();
        Deque<Long> timestamps = attemptsByIp.computeIfAbsent(clientKey, k -> new ArrayDeque<>());
        synchronized (timestamps) {
            while (!timestamps.isEmpty() && (now - timestamps.peekFirst()) > WINDOW_MS) {
                timestamps.pollFirst();
            }
            if (timestamps.size() >= MAX_ATTEMPTS) {
                throw new ApiException(
                        HttpStatus.TOO_MANY_REQUESTS,
                        "Too many authentication attempts. Please wait a minute and try again."
                );
            }
            timestamps.addLast(now);
        }
    }
}

