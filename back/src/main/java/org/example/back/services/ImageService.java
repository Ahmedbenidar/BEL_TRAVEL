package org.example.back.services;

import org.example.back.entities.Image;
import org.example.back.entities.Sejour;
import org.example.back.repositories.ImageRepository;
import org.example.back.repositories.SejourRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.time.LocalDate;
import java.util.List;
import java.util.UUID;

@Service
public class ImageService {
    
    @Autowired
    private ImageRepository imageRepository;
    
    @Autowired
    private SejourRepository sejourRepository;
    
    private static final String UPLOAD_DIR = "uploads/images/";
    
    public List<Image> getAllImages() {
        return imageRepository.findAll();
    }
    
    public List<Image> getImagesBySejour(Long sejourId) {
        return imageRepository.findBySejourId(sejourId);
    }
    
    public List<Image> getMainImagesBySejour(Long sejourId) {
        return imageRepository.findBySejourIdAndPrincipaleTrue(sejourId);
    }
    
    public Image getImageById(Long id) {
        return imageRepository.findById(id)
            .orElseThrow(() -> new RuntimeException("Image not found"));
    }
    
    public Image uploadImage(MultipartFile file, Long sejourId, boolean principale) throws IOException {
        Sejour sejour = sejourRepository.findById(sejourId)
            .orElseThrow(() -> new RuntimeException("Sejour not found"));
        
        String fileName = UUID.randomUUID() + "_" + file.getOriginalFilename();
        
        Path path = Paths.get(UPLOAD_DIR + fileName);
        Files.createDirectories(path.getParent());
        Files.write(path, file.getBytes());
        
        Image image = Image.builder()
            .nom(fileName)
            .url("/api/images/file/" + fileName)
            .principale(principale)
            .description(file.getOriginalFilename())
            .dateAjout(LocalDate.now())
            .sejour(sejour)
            .build();
        
        return imageRepository.save(image);
    }
    
    public void deleteImage(Long id) {
        Image image = imageRepository.findById(id)
            .orElseThrow(() -> new RuntimeException("Image not found"));
        
        Path path = Paths.get(UPLOAD_DIR + image.getNom());
        try {
            Files.deleteIfExists(path);
        } catch (IOException e) {
            // Handle deletion error
        }
        
        imageRepository.deleteById(id);
    }
}
