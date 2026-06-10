package com.his.backend.controller;

import org.springframework.core.io.Resource;
import org.springframework.core.io.UrlResource;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.nio.file.Path;
import java.nio.file.Paths;

@RestController
@RequestMapping("/audio")
@CrossOrigin(origins = "*")
public class AudioController {

    @GetMapping("/{filename:.+}")
    public ResponseEntity<Resource> getAudio(
            @PathVariable String filename) {

        try {

            Path filePath =
                    Paths.get("uploads")
                            .resolve(filename)
                            .normalize();

            Resource resource =
                    new UrlResource(filePath.toUri());

            if (!resource.exists()) {
                return ResponseEntity.notFound().build();
            }

            return ResponseEntity.ok()
                    .body(resource);

        } catch (Exception e) {
            return ResponseEntity.notFound().build();
        }
    }
}