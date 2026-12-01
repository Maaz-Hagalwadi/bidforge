package com.bidforge.auth.user;

import com.bidforge.auth.user.dto.request.UpdateUserRequest;
import com.bidforge.auth.user.dto.response.UserResponse;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.io.Resource;
import org.springframework.core.io.UrlResource;
import org.springframework.http.HttpHeaders;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.util.StringUtils;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.util.List;

@RestController
@RequestMapping("/users")
@RequiredArgsConstructor
public class UserController {

    private final UserService userService;

    @Value("${app.upload-dir:uploads}")
    private String uploadDir;

    @GetMapping("/me")
    public UserResponse getProfile() {
        return userService.getCurrentUser();
    }

    @PatchMapping("/me")
    public UserResponse updateProfile(@Valid @RequestBody UpdateUserRequest request) {
        return userService.updateCurrentUser(request);
    }

    @GetMapping("/{id}")
    public UserResponse getUserById(@PathVariable Long id) {
        return userService.getUserById(id);
    }

    @GetMapping("/search")
    @PreAuthorize("hasRole('CLIENT')")
    public List<UserResponse> searchFreelancers(@RequestParam String q) {
        return userService.searchFreelancers(q);
    }

    @PostMapping("/profile-image")
    public ResponseEntity<UserResponse> uploadProfileImage(
            @RequestParam("file") MultipartFile file) throws IOException {
        return ResponseEntity.ok(userService.updateProfileImage(file));
    }

    @GetMapping("/profile-image/{filename:.+}")
    public ResponseEntity<Resource> serveProfileImage(
            @PathVariable String filename) throws IOException {
        String cleanFilename = StringUtils.cleanPath(filename).replace("..", "").replace("/", "");
        Path file = Paths.get(uploadDir, "profiles", cleanFilename);
        Resource resource = new UrlResource(file.toUri());
        if (!resource.exists()) return ResponseEntity.notFound().build();
        return ResponseEntity.ok()
                .header(HttpHeaders.CONTENT_DISPOSITION, "inline; filename=\"" + cleanFilename + "\"")
                .body(resource);
    }
}
