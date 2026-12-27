package org.example.back.controllers;

import org.example.back.entities.Utilisateur;
import org.example.back.entities.Role;
import org.example.back.dto.CreateUtilisateurRequest;
import org.example.back.dto.LoginRequest;
import org.example.back.services.UtilisateurService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/utilisateurs")
@CrossOrigin(origins = {"http://localhost:3000", "http://localhost:3001", "http://localhost:5173"})
public class UtilisateurController {
    
    @Autowired
    private UtilisateurService utilisateurService;
    
    @GetMapping
    public List<Utilisateur> getAllUtilisateurs() {
        return utilisateurService.getAllUtilisateurs();
    }
    
    @GetMapping("/{id}")
    public ResponseEntity<Utilisateur> getUtilisateurById(@PathVariable Long id) {
        return utilisateurService.getUtilisateurById(id)
            .map(ResponseEntity::ok)
            .orElse(ResponseEntity.notFound().build());
    }
    
    @GetMapping("/email/{email}")
    public ResponseEntity<Utilisateur> getUtilisateurByEmail(@PathVariable String email) {
        return utilisateurService.getUtilisateurByEmail(email)
            .map(ResponseEntity::ok)
            .orElse(ResponseEntity.notFound().build());
    }
    
    @PostMapping
    public ResponseEntity<java.util.Map<String, Object>> createUtilisateur(@RequestBody CreateUtilisateurRequest request) {
        try {
            Utilisateur utilisateur = Utilisateur.builder()
                    .nom(request.getNom())
                    .prenom(request.getPrenom())
                    .email(request.getEmail())
                    .motDePasse(request.getMotDePasse())
                    .telephone(request.getTelephone())
                    .adresse(request.getAdresse())
                    .ville(request.getVille())
                    .codePostal(request.getCodePostal())
                    .pays(request.getPays())
                    .build();

            Utilisateur createdUtilisateur = utilisateurService.createUtilisateur(utilisateur);
            java.util.Map<String, Object> resp = java.util.Map.of(
                "id", createdUtilisateur.getId(),
                "email", createdUtilisateur.getEmail(),
                "nom", createdUtilisateur.getNom(),
                "prenom", createdUtilisateur.getPrenom()
            );
            return ResponseEntity.ok(resp);
        } catch (Exception e) {
            e.printStackTrace();
            java.util.Map<String, Object> err = new java.util.HashMap<>();
            err.put("error", e.getMessage());
            if (e.getCause() != null) err.put("cause", e.getCause().toString());
            return ResponseEntity.status(500).body(err);
        }
    }
    
    @PutMapping("/{id}")
    public ResponseEntity<Utilisateur> updateUtilisateur(@PathVariable Long id, @RequestBody Utilisateur utilisateurDetails) {
        try {
            Utilisateur updatedUtilisateur = utilisateurService.updateUtilisateur(id, utilisateurDetails);
            return ResponseEntity.ok(updatedUtilisateur);
        } catch (Exception e) {
            return ResponseEntity.badRequest().build();
        }
    }
    
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteUtilisateur(@PathVariable Long id) {
        utilisateurService.deleteUtilisateur(id);
        return ResponseEntity.noContent().build();
    }
    
    @PostMapping("/login")
    public ResponseEntity<java.util.Map<String, String>> login(@RequestBody LoginRequest request) {
        System.out.println("Login attempt for: " + request.getEmail());
        boolean authenticated = utilisateurService.authenticate(request.getEmail(), request.getMotDePasse());
        if (authenticated) {
            return ResponseEntity.ok(java.util.Map.of("status", "ok", "message", "Login successful"));
        } else {
            return ResponseEntity.status(401).body(java.util.Map.of("status", "error", "message", "Invalid credentials"));
        }
    }

    @PostMapping("/admin")
    public ResponseEntity<java.util.Map<String, Object>> createAdmin(@RequestBody CreateUtilisateurRequest request) {
        try {
            Utilisateur utilisateur = Utilisateur.builder()
                    .nom(request.getNom())
                    .prenom(request.getPrenom())
                    .email(request.getEmail())
                    .motDePasse(request.getMotDePasse())
                    .telephone(request.getTelephone())
                    .adresse(request.getAdresse())
                    .ville(request.getVille())
                    .codePostal(request.getCodePostal())
                    .pays(request.getPays())
                    .build();

            // Force admin role
            utilisateur.setRole(Role.ADMIN);
            Utilisateur createdUtilisateur = utilisateurService.createUtilisateur(utilisateur);
            java.util.Map<String, Object> resp = java.util.Map.of(
                "id", createdUtilisateur.getId(),
                "email", createdUtilisateur.getEmail(),
                "nom", createdUtilisateur.getNom(),
                "prenom", createdUtilisateur.getPrenom(),
                "role", createdUtilisateur.getRole() != null ? createdUtilisateur.getRole().name() : null
            );
            return ResponseEntity.ok(resp);
        } catch (Exception e) {
            e.printStackTrace();
            java.util.Map<String, Object> err = new java.util.HashMap<>();
            err.put("error", e.getMessage());
            if (e.getCause() != null) err.put("cause", e.getCause().toString());
            return ResponseEntity.status(500).body(err);
        }
    }
}
