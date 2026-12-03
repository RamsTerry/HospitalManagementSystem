package com.hms.controller;

import com.hms.exception.BusinessException;
import com.hms.exception.NotFoundException;
import com.hms.model.User;
import com.hms.repository.UserRepository;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/users")
@RequiredArgsConstructor
public class UserController {
    private final UserRepository users;
    private final PasswordEncoder encoder;

    @GetMapping
    public List<User> list() { return users.findAll(); }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public User create(@Valid @RequestBody User body) {
        if (body.getPassword() == null || body.getPassword().length() < 8) {
            throw new BusinessException("Password must be at least 8 characters.");
        }
        if (users.existsByUsername(body.getUsername())) {
            throw new BusinessException("That username is already taken.", HttpStatus.CONFLICT);
        }
        body.setId(null);
        body.setPassword(encoder.encode(body.getPassword()));
        return users.save(body);
    }

    @PutMapping("/{id}")
    public User update(@PathVariable Long id, @Valid @RequestBody User body) {
        User u = users.findById(id).orElseThrow(() -> new NotFoundException("User not found"));
        u.setFullName(body.getFullName());
        u.setEmail(body.getEmail());
        u.setRole(body.getRole());
        u.setEnabled(body.isEnabled());
        if (body.getPassword() != null && !body.getPassword().isBlank()) {
            if (body.getPassword().length() < 8) throw new BusinessException("Password must be at least 8 characters.");
            u.setPassword(encoder.encode(body.getPassword()));
        }
        return users.save(u);
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(@PathVariable Long id, Authentication auth) {
        User u = users.findById(id).orElseThrow(() -> new NotFoundException("User not found"));
        if (u.getUsername().equals(auth.getName())) {
            throw new BusinessException("You can't delete your own account.");
        }
        users.delete(u);
    }
}
