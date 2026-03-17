package com.amaclone.api.controller;

import com.amaclone.api.dto.UserDTO;
import com.amaclone.api.entity.Address;
import com.amaclone.api.entity.User;
import com.amaclone.api.service.UserService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

@RestController
@Tag(name = "Users", description = "User profile management — each user can only manage their own profile")
@SecurityRequirement(name = "bearerAuth")
@RequestMapping("/api/users")
@RequiredArgsConstructor
@CrossOrigin(origins = "*")
public class UserController {

    private final UserService userService;

    @GetMapping("/{id}")
    @Operation(summary = "Get user profile [login required — own profile only]")
    public ResponseEntity<UserDTO> getUserById(
            @PathVariable String id,
            @AuthenticationPrincipal UserDetails userDetails) {
        User user = userService.findById(id).orElse(null);
        if (user == null) return ResponseEntity.notFound().build();
        enforceOwnership(user, userDetails);
        return ResponseEntity.ok(userService.toDTO(user));
    }

    @PutMapping("/{id}")
    @Operation(summary = "Update user profile [login required — own profile only]")
    public ResponseEntity<UserDTO> updateUser(
            @PathVariable String id,
            @RequestBody User updatedUser,
            @AuthenticationPrincipal UserDetails userDetails) {
        User existing = userService.findById(id).orElse(null);
        if (existing == null) return ResponseEntity.notFound().build();
        enforceOwnership(existing, userDetails);
        // Prevent role escalation — users cannot change their own role
        updatedUser.setRole(existing.getRole());
        updatedUser.setId(id);
        return ResponseEntity.ok(userService.toDTO(userService.save(updatedUser)));
    }

    @PostMapping("/{id}/addresses")
    @Operation(summary = "Add a shipping address [login required — own profile only]")
    public ResponseEntity<UserDTO> addAddress(
            @PathVariable String id,
            @RequestBody Address address,
            @AuthenticationPrincipal UserDetails userDetails) {
        User existing = userService.findById(id).orElse(null);
        if (existing == null) return ResponseEntity.notFound().build();
        enforceOwnership(existing, userDetails);
        try {
            return ResponseEntity.ok(userService.toDTO(userService.addAddress(id, address)));
        } catch (RuntimeException e) {
            return ResponseEntity.notFound().build();
        }
    }

    // ── Helper ────────────────────────────────────────────────────────────────

    private void enforceOwnership(User user, UserDetails userDetails) {
        if (!user.getEmail().equals(userDetails.getUsername())) {
            throw new AccessDeniedException("You can only access your own profile");
        }
    }
}
