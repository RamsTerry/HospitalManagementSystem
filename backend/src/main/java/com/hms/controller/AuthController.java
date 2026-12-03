package com.hms.controller;

import com.hms.dto.Dtos.AuthResponse;
import com.hms.dto.Dtos.LoginRequest;
import com.hms.model.User;
import com.hms.repository.UserRepository;
import com.hms.security.JwtService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/auth")
@RequiredArgsConstructor
public class AuthController {
    private final AuthenticationManager authManager;
    private final UserRepository users;
    private final JwtService jwt;

    @PostMapping("/login")
    public AuthResponse login(@Valid @RequestBody LoginRequest r) {
        authManager.authenticate(new UsernamePasswordAuthenticationToken(r.username(), r.password()));
        return respond(users.findByUsername(r.username()).orElseThrow());
    }

    @GetMapping("/me")
    public AuthResponse me(Authentication auth) {
        return respond(users.findByUsername(auth.getName()).orElseThrow());
    }

    private AuthResponse respond(User u) {
        return new AuthResponse(jwt.generate(u.getUsername()), u.getUsername(), u.getFullName(), u.getRole().name());
    }
}
