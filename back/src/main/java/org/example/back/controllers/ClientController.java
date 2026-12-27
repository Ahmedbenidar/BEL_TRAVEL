package org.example.back.controllers;

import org.example.back.entities.*;
import org.example.back.repositories.*;
import org.example.back.services.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.*;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/client")
@CrossOrigin(origins = {"http://localhost:3000", "http://localhost:3001", "http://localhost:5173"})
public class ClientController {

    @Autowired private UtilisateurRepository utilisateurRepository;
    @Autowired private DevisRepository devisRepository;
    @Autowired private FavoriRepository favoriRepository;
    @Autowired private AvisRepository avisRepository;
    @Autowired private SejourRepository sejourRepository;
    @Autowired private FavoriService favoriService;
    @Autowired private AvisService avisService;
    @Autowired private DevisService devisService;
    @Autowired private ReservationRepository reservationRepository;
    @Autowired private CouponRepository couponRepository;
    @Autowired private BCryptPasswordEncoder passwordEncoder;
    @Autowired private UtilisateurService utilisateurService;

    // ─── DASHBOARD ───────────────────────────────────────────────

    @GetMapping("/dashboard/{userId}")
    public ResponseEntity<Map<String, Object>> getDashboard(@PathVariable Long userId) {
        Utilisateur user = utilisateurRepository.findById(userId).orElse(null);
        if (user == null) return ResponseEntity.notFound().build();

        long nbDevis = devisRepository.countByUtilisateurId(userId);
        long nbFavoris = favoriRepository.countByUtilisateurId(userId);
        long nbAvis = avisRepository.countByUtilisateurId(userId);
        long nbReservations = reservationRepository.countByUtilisateurId(userId);

        Map<String, Object> stats = new LinkedHashMap<>();
        stats.put("nbDevis", nbDevis);
        stats.put("nbFavoris", nbFavoris);
        stats.put("nbAvis", nbAvis);
        stats.put("nbReservations", nbReservations);
        stats.put("prenom", user.getPrenom());
        stats.put("nom", user.getNom());
        stats.put("email", user.getEmail());
        stats.put("points", user.getPoints());
        stats.put("niveau", user.getNiveauFidelite() != null ? user.getNiveauFidelite().name() : "BRONZE");
        stats.put("nbVoyages", 16);
        return ResponseEntity.ok(stats);
    }

    // ─── PROFILE ────────────────────────────────────────────────

    @PutMapping("/profile/{userId}")
    public ResponseEntity<Map<String, Object>> updateProfile(
            @PathVariable Long userId, @RequestBody Map<String, String> body) {
        Utilisateur u = utilisateurRepository.findById(userId).orElse(null);
        if (u == null) return ResponseEntity.notFound().build();

        if (body.containsKey("nom")) u.setNom(body.get("nom"));
        if (body.containsKey("prenom")) u.setPrenom(body.get("prenom"));
        if (body.containsKey("email")) u.setEmail(body.get("email"));
        if (body.containsKey("telephone")) u.setTelephone(body.get("telephone"));
        if (body.containsKey("adresse")) u.setAdresse(body.get("adresse"));
        if (body.containsKey("ville")) u.setVille(body.get("ville"));
        if (body.containsKey("codePostal")) u.setCodePostal(body.get("codePostal"));
        if (body.containsKey("pays")) u.setPays(body.get("pays"));
        utilisateurRepository.save(u);

        Map<String, Object> resp = new LinkedHashMap<>();
        resp.put("status", "ok");
        return ResponseEntity.ok(resp);
    }

    @PutMapping("/password/{userId}")
    public ResponseEntity<Map<String, Object>> changePassword(
            @PathVariable Long userId, @RequestBody Map<String, String> body) {
        Utilisateur u = utilisateurRepository.findById(userId).orElse(null);
        if (u == null) return ResponseEntity.notFound().build();

        String oldPwd = body.get("oldPassword");
        String newPwd = body.get("newPassword");

        if (!passwordEncoder.matches(oldPwd, u.getMotDePasse())) {
            return ResponseEntity.badRequest().body(Map.of("error", "Ancien mot de passe incorrect"));
        }
        u.setMotDePasse(passwordEncoder.encode(newPwd));
        utilisateurRepository.save(u);
        return ResponseEntity.ok(Map.of("status", "ok"));
    }

    // ─── FAVORIS ────────────────────────────────────────────────

    @GetMapping("/favoris/{userId}")
    public ResponseEntity<List<Map<String, Object>>> getFavoris(@PathVariable Long userId) {
        List<Favori> favs = favoriRepository.findByUtilisateurId(userId);
        List<Map<String, Object>> result = favs.stream().map(f -> {
            Sejour s = f.getSejour();
            Map<String, Object> m = new LinkedHashMap<>();
            m.put("id", f.getId());
            m.put("sejourId", s.getId());
            m.put("titre", s.getTitre());
            m.put("destination", s.getDestination());
            m.put("prixBase", s.getPrixBase());
            m.put("nbJours", s.getNbJours());
            m.put("dateAjout", f.getDateAjout());
            if (s.getImages() != null && !s.getImages().isEmpty()) {
                m.put("imageUrl", s.getImages().get(0).getUrl());
            }
            return m;
        }).collect(Collectors.toList());
        return ResponseEntity.ok(result);
    }

    @PostMapping("/favoris/{userId}/{sejourId}")
    public ResponseEntity<Map<String, Object>> toggleFavori(
            @PathVariable Long userId, @PathVariable Long sejourId) {
        boolean exists = favoriRepository.existsByUtilisateurIdAndSejourId(userId, sejourId);
        if (exists) {
            favoriService.removeFromFavoris(userId, sejourId);
            return ResponseEntity.ok(Map.of("status", "removed"));
        } else {
            Favori f = Favori.builder()
                .utilisateur(utilisateurRepository.getReferenceById(userId))
                .sejour(sejourRepository.getReferenceById(sejourId))
                .dateAjout(LocalDate.now())
                .build();
            favoriRepository.save(f);
            return ResponseEntity.ok(Map.of("status", "added"));
        }
    }

    @GetMapping("/favoris/{userId}/check/{sejourId}")
    public ResponseEntity<Map<String, Object>> isFavori(
            @PathVariable Long userId, @PathVariable Long sejourId) {
        boolean fav = favoriRepository.existsByUtilisateurIdAndSejourId(userId, sejourId);
        return ResponseEntity.ok(Map.of("isFavori", fav));
    }

    // ─── DEVIS ──────────────────────────────────────────────────

    @GetMapping("/devis/{userId}")
    public ResponseEntity<List<Map<String, Object>>> getMyDevis(@PathVariable Long userId) {
        List<Devis> devis = devisRepository.findByUtilisateurId(userId);
        List<Map<String, Object>> result = devis.stream().map(d -> {
            Map<String, Object> m = new LinkedHashMap<>();
            m.put("id", d.getId());
            m.put("reference", d.getReference());
            m.put("dateDemande", d.getDateDemande());
            m.put("dateDebut", d.getDateDebut());
            m.put("dateFin", d.getDateFin());
            m.put("nbParticipants", d.getNbParticipants());
            m.put("prixTotal", d.getPrixTotal());
            m.put("etat", d.getEtat().name());
            m.put("commentaires", d.getCommentaires());
            m.put("destination", d.getSejour() != null ? d.getSejour().getDestination() : null);
            m.put("sejourTitre", d.getSejour() != null ? d.getSejour().getTitre() : null);
            m.put("sejourId", d.getSejour() != null ? d.getSejour().getId() : null);
            return m;
        }).collect(Collectors.toList());
        return ResponseEntity.ok(result);
    }

    @PostMapping("/devis/{userId}/{sejourId}")
    public ResponseEntity<Map<String, Object>> requestDevis(
            @PathVariable Long userId, @PathVariable Long sejourId,
            @RequestBody Map<String, String> body) {
        try {
            Sejour sejour = sejourRepository.findById(sejourId)
                .orElseThrow(() -> new RuntimeException("Sejour not found"));
            Utilisateur user = utilisateurRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found"));

            Devis devis = Devis.builder()
                .sejour(sejour)
                .utilisateur(user)
                .dateDebut(body.containsKey("dateDebut") ? LocalDate.parse(body.get("dateDebut")) : LocalDate.now().plusDays(30))
                .dateFin(body.containsKey("dateFin") ? LocalDate.parse(body.get("dateFin")) : LocalDate.now().plusDays(37))
                .nbParticipants(body.containsKey("nbParticipants") ? Integer.parseInt(body.get("nbParticipants")) : 1)
                .commentaires(body.getOrDefault("commentaires", ""))
                .build();

            Devis created = devisService.createDevis(devis, sejourId, userId);
            Map<String, Object> resp = new LinkedHashMap<>();
            resp.put("id", created.getId());
            resp.put("reference", created.getReference());
            resp.put("status", "ok");
            return ResponseEntity.ok(resp);
        } catch (Exception e) {
            e.printStackTrace();
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }

    // ─── AVIS ──────────────────────────────────────────────────

    @GetMapping("/avis/{userId}")
    public ResponseEntity<List<Map<String, Object>>> getMyAvis(@PathVariable Long userId) {
        List<Avis> avis = avisRepository.findByUtilisateurId(userId);
        List<Map<String, Object>> result = avis.stream().map(a -> {
            Map<String, Object> m = new LinkedHashMap<>();
            m.put("id", a.getId());
            m.put("note", a.getNote());
            m.put("commentaire", a.getCommentaire());
            m.put("dateAjout", a.getDateAjout());
            m.put("sejourId", a.getSejour().getId());
            m.put("sejourTitre", a.getSejour().getTitre());
            m.put("destination", a.getSejour().getDestination());
            return m;
        }).collect(Collectors.toList());
        return ResponseEntity.ok(result);
    }

    @PostMapping("/avis/{userId}/{sejourId}")
    public ResponseEntity<Map<String, Object>> postAvis(
            @PathVariable Long userId, @PathVariable Long sejourId,
            @RequestBody Map<String, Object> body) {
        try {
            Avis avis = Avis.builder()
                .utilisateur(utilisateurRepository.getReferenceById(userId))
                .sejour(sejourRepository.getReferenceById(sejourId))
                .note((int) body.get("note"))
                .commentaire((String) body.getOrDefault("commentaire", ""))
                .dateAjout(LocalDate.now())
                .publie(true)
                .build();
            Avis saved = avisService.createAvis(avis);
            Map<String, Object> resp = new LinkedHashMap<>();
            resp.put("id", saved.getId());
            resp.put("status", "ok");
            return ResponseEntity.ok(resp);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }

    @PutMapping("/avis/{avisId}")
    public ResponseEntity<Map<String, Object>> updateAvis(
            @PathVariable Long avisId, @RequestBody Map<String, Object> body) {
        Avis avis = avisRepository.findById(avisId).orElse(null);
        if (avis == null) return ResponseEntity.notFound().build();
        if (body.containsKey("note")) avis.setNote((int) body.get("note"));
        if (body.containsKey("commentaire")) avis.setCommentaire((String) body.get("commentaire"));
        avisRepository.save(avis);
        return ResponseEntity.ok(Map.of("status", "ok"));
    }

    // ─── COUPONS / FIDÉLITÉ ──────────────────────────────────────

    @PostMapping("/coupon/convert")
    public ResponseEntity<Map<String, Object>> convertPoints(@RequestBody Map<String, Object> body) {
        try {
            System.out.println("🔥 CONVERT received body: " + body);
            Long userId = Long.valueOf(body.get("userId").toString());
            Utilisateur user = utilisateurRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found"));

            int points = user.getPoints();
            System.out.println("🔥 User " + userId + " has " + points + " points");
            int pointsToConvert = body.containsKey("points") ? Integer.parseInt(body.get("points").toString()) : points;
            System.out.println("🔥 pointsToConvert from body: " + pointsToConvert);
            if (pointsToConvert < 100) {
                return ResponseEntity.badRequest().body(Map.of("error", "Il faut au moins 100 points pour créer un coupon"));
            }
            if (pointsToConvert > points) {
                return ResponseEntity.badRequest().body(Map.of("error", "Points insuffisants"));
            }
            pointsToConvert = (pointsToConvert / 100) * 100; // Round to nearest 100
            System.out.println("🔥 After rounding, pointsToConvert: " + pointsToConvert);

            int valeur = (pointsToConvert / 100) * 10;
            String code = "BEL-" + UUID.randomUUID().toString().substring(0, 8).toUpperCase();
            
            Coupon coupon = Coupon.builder()
                .code(code)
                .valeur(valeur)
                .dateCreation(LocalDateTime.now())
                .dateExpiration(LocalDateTime.now().plusDays(15))
                .utilise(false)
                .utilisateur(user)
                .build();
            couponRepository.save(coupon);

            user.setPoints(points - pointsToConvert);
            System.out.println("🔥 New points: " + user.getPoints() + " (was " + points + " - " + pointsToConvert + ")");
            utilisateurRepository.save(user);

            Map<String, Object> resp = new LinkedHashMap<>();
            resp.put("code", code);
            resp.put("valeur", valeur);
            resp.put("dateExpiration", coupon.getDateExpiration().toString());
            resp.put("status", "ok");
            return ResponseEntity.ok(resp);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }

    @GetMapping("/coupons/{userId}")
    public ResponseEntity<List<Map<String, Object>>> getCoupons(@PathVariable Long userId) {
        List<Coupon> coupons = couponRepository.findAll().stream()
            .filter(c -> c.getUtilisateur().getId().equals(userId) && !c.isUtilise())
            .toList();
        List<Map<String, Object>> result = coupons.stream().map(c -> {
            Map<String, Object> m = new LinkedHashMap<>();
            m.put("id", c.getId());
            m.put("code", c.getCode());
            m.put("valeur", c.getValeur());
            m.put("dateCreation", c.getDateCreation().toString());
            m.put("dateExpiration", c.getDateExpiration().toString());
            m.put("expired", c.getDateExpiration().isBefore(LocalDateTime.now()));
            return m;
        }).collect(Collectors.toList());
        return ResponseEntity.ok(result);
    }
}
