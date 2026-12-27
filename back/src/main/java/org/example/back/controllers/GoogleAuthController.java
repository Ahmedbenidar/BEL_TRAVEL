package org.example.back.controllers;

import org.example.back.entities.Utilisateur;
import org.example.back.repositories.UtilisateurRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.ResponseEntity;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.web.bind.annotation.*;

import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.time.Duration;
import java.time.LocalDate;
import java.util.LinkedHashMap;
import java.util.Map;

@RestController
@RequestMapping("/api/auth")
@CrossOrigin(origins = {"http://localhost:3000", "http://localhost:3001", "http://localhost:5173"})
public class GoogleAuthController {

    @Autowired
    private UtilisateurRepository utilisateurRepository;

    @Autowired
    private BCryptPasswordEncoder passwordEncoder;

    @Value("${google.client.id}")
    private String googleClientId;

    @GetMapping("/google-client-id")
    public ResponseEntity<Map<String, String>> getClientId() {
        return ResponseEntity.ok(Map.of("clientId", googleClientId));
    }

    @PostMapping("/google")
    public ResponseEntity<Map<String, Object>> googleAuth(@RequestBody Map<String, String> body) {
        try {
            String credential = body.get("credential");
            if (credential == null || credential.isBlank()) {
                return ResponseEntity.badRequest().body(Map.of("error", "Credential manquant"));
            }

            // Verify token with Google
            HttpClient client = HttpClient.newBuilder()
                .connectTimeout(Duration.ofSeconds(10))
                .build();
            HttpRequest request = HttpRequest.newBuilder()
                .uri(URI.create("https://oauth2.googleapis.com/tokeninfo?id_token=" + credential))
                .timeout(Duration.ofSeconds(10))
                .GET()
                .build();
            HttpResponse<String> response = client.send(request, HttpResponse.BodyHandlers.ofString());

            if (response.statusCode() != 200) {
                return ResponseEntity.badRequest().body(Map.of("error", "Token Google invalide"));
            }

            // Parse response manually
            String jsonBody = response.body();
            String email = extractJsonValue(jsonBody, "email");
            String name = extractJsonValue(jsonBody, "name");
            String givenName = extractJsonValue(jsonBody, "given_name");
            String familyName = extractJsonValue(jsonBody, "family_name");
            String picture = extractJsonValue(jsonBody, "picture");

            if (email == null) {
                return ResponseEntity.badRequest().body(Map.of("error", "Email introuvable dans le token Google"));
            }

            // Find or create user
            Utilisateur user = utilisateurRepository.findByEmail(email).orElse(null);
            boolean isNew = false;

            if (user == null) {
                // Create new user
                user = new Utilisateur();
                user.setEmail(email);
                user.setPrenom(givenName != null ? givenName : (name != null ? name.split(" ")[0] : "Utilisateur"));
                user.setNom(familyName != null ? familyName : (name != null && name.contains(" ") ? name.substring(name.indexOf(" ") + 1) : "Google"));
                user.setMotDePasse(passwordEncoder.encode("google_" + System.currentTimeMillis()));
                user.setDateInscription(LocalDate.now());
                user.setRole(org.example.back.entities.Role.CLIENT);
                user.setActive(true);
                user.setPoints(0);
                user.setNiveauFidelite(org.example.back.entities.NiveauFidelite.BRONZE);
                utilisateurRepository.save(user);
                isNew = true;
            }

            Map<String, Object> result = new LinkedHashMap<>();
            result.put("id", user.getId());
            result.put("email", user.getEmail());
            result.put("nom", user.getNom());
            result.put("prenom", user.getPrenom());
            result.put("role", user.getRole().name());
            result.put("points", user.getPoints());
            result.put("niveauFidelite", user.getNiveauFidelite() != null ? user.getNiveauFidelite().name() : "BRONZE");
            result.put("telephone", user.getTelephone() != null ? user.getTelephone() : "");
            result.put("adresse", user.getAdresse() != null ? user.getAdresse() : "");
            result.put("ville", user.getVille() != null ? user.getVille() : "");
            result.put("codePostal", user.getCodePostal() != null ? user.getCodePostal() : "");
            result.put("pays", user.getPays() != null ? user.getPays() : "");
            result.put("isNew", isNew);
            return ResponseEntity.ok(result);

        } catch (Exception e) {
            e.printStackTrace();
            return ResponseEntity.badRequest().body(Map.of("error", "Erreur auth Google: " + e.getMessage()));
        }
    }

    private String extractJsonValue(String json, String key) {
        String search = "\"" + key + "\":\"";
        int start = json.indexOf(search);
        if (start == -1) {
            search = "\"" + key + "\": \"";
            start = json.indexOf(search);
        }
        if (start == -1) return null;
        start += search.length();
        int end = json.indexOf("\"", start);
        if (end == -1) return null;
        return json.substring(start, end);
    }
}
