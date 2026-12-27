package org.example.back.controllers;

import org.example.back.entities.Image;
import org.example.back.services.ImageService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.core.io.FileSystemResource;
import org.springframework.core.io.Resource;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.util.List;

@RestController
@RequestMapping("/api/images")
@CrossOrigin(origins = {"http://localhost:3000", "http://localhost:3001", "http://localhost:5173"})
public class ImageController {
    
    @Autowired
    private ImageService imageService;
    
    @GetMapping
    public List<Image> getAllImages() {
        return imageService.getAllImages();
    }
    
    @GetMapping("/sejour/{sejourId}")
    public List<Image> getImagesBySejour(@PathVariable Long sejourId) {
        return imageService.getImagesBySejour(sejourId);
    }
    
    @GetMapping("/sejour/{sejourId}/principale")
    public List<Image> getMainImagesBySejour(@PathVariable Long sejourId) {
        return imageService.getMainImagesBySejour(sejourId);
    }
    
    @GetMapping("/{id}")
    public ResponseEntity<Image> getImageById(@PathVariable Long id) {
        return ResponseEntity.ok(imageService.getImageById(id));
    }
    
    @GetMapping("/file/{filename}")
    public ResponseEntity<Resource> getImageFile(@PathVariable String filename) {
        Path path = Paths.get("uploads/images/" + filename);
        Resource resource = new FileSystemResource(path);
        if (!resource.exists()) return ResponseEntity.notFound().build();
        String contentType = "image/jpeg";
        if (filename.endsWith(".png")) contentType = "image/png";
        else if (filename.endsWith(".gif")) contentType = "image/gif";
        else if (filename.endsWith(".webp")) contentType = "image/webp";
        return ResponseEntity.ok().contentType(MediaType.parseMediaType(contentType)).body(resource);
    }
    
    @PostMapping
    public ResponseEntity<Image> uploadImage(
            @RequestParam("file") MultipartFile file,
            @RequestParam("sejourId") Long sejourId,
            @RequestParam(value = "principale", defaultValue = "false") boolean principale) {
        try {
            Image image = imageService.uploadImage(file, sejourId, principale);
            return ResponseEntity.ok(image);
        } catch (IOException e) {
            return ResponseEntity.badRequest().build();
        }
    }
    
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteImage(@PathVariable Long id) {
        imageService.deleteImage(id);
        return ResponseEntity.noContent().build();
    }
}
