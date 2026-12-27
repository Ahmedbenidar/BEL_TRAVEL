package org.example.back.controllers;

import org.example.back.dto.CreateSejourRequest;
import org.example.back.entities.Sejour;
import org.example.back.entities.Saison;
import org.example.back.repositories.ReservationRepository;
import org.example.back.services.SejourService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/sejours")
@CrossOrigin(origins = {"http://localhost:3000", "http://localhost:3001", "http://localhost:5173"})
public class SejourController {
    
    @Autowired
    private SejourService sejourService;

    @Autowired
    private ReservationRepository reservationRepository;
    
    @GetMapping
    public List<Sejour> getAllSejours(@RequestParam(required = false, defaultValue = "false") boolean all) {
        return all ? sejourService.getAllSejours() : sejourService.getAllActiveSejours();
    }
    
    @GetMapping("/{id}")
    public ResponseEntity<Sejour> getSejourById(@PathVariable Long id) {
        return sejourService.getSejourById(id)
            .map(ResponseEntity::ok)
            .orElse(ResponseEntity.notFound().build());
    }
    
    @GetMapping("/rechercher")
    public List<Sejour> rechercherSejours(
            @RequestParam(required = false) String destination,
            @RequestParam(required = false) String categorie,
            @RequestParam(required = false) LocalDate dateDebut,
            @RequestParam(required = false) LocalDate dateFin,
            @RequestParam(required = false) BigDecimal prixMax) {
        return sejourService.rechercherSejours(destination, categorie, dateDebut, dateFin, prixMax);
    }
    
    @GetMapping("/destination/{destination}")
    public List<Sejour> getSejoursByDestination(@PathVariable String destination) {
        return sejourService.getAllActiveSejours().stream()
            .filter(s -> s.getDestination().toLowerCase().contains(destination.toLowerCase()))
            .toList();
    }
    
    @GetMapping("/categorie/{categorie}")
    public List<Sejour> getSejoursByCategorie(@PathVariable String categorie) {
        return sejourService.getAllSejours().stream()
            .filter(s -> s.getCategorie().equals(categorie))
            .toList();
    }
    
    @GetMapping("/saison/{saison}")
    public List<Sejour> getSejoursBySaison(@PathVariable String saison) {
        return sejourService.getAllSejours().stream()
            .filter(s -> s.getSaison().name().equalsIgnoreCase(saison))
            .toList();
    }
    
    @PostMapping
    public ResponseEntity<Sejour> createSejour(@RequestBody CreateSejourRequest req) {
        try {
            Sejour sejour = Sejour.builder()
                .titre(req.getTitre())
                .description(req.getDescription())
                .destination(req.getDestination())
                .prixBase(req.getPrixBase())
                .dateDebut(req.getDateDebut())
                .dateFin(req.getDateFin())
                .nbJours(req.getNbJours())
                .nbMinParticipants(req.getNbMinParticipants())
                .nbMaxParticipants(req.getNbMaxParticipants())
                .placesDisponibles(req.getPlacesDisponibles() > 0 ? req.getPlacesDisponibles() : req.getNbMaxParticipants())
                .categorie(req.getCategorie())
                .active(req.isActive())
                .saison(req.getSaison() != null ? Saison.valueOf(req.getSaison()) : null)
                .panoramaUrl(req.getPanoramaUrl())
                .build();
            Sejour created = sejourService.createSejour(sejour);
            return ResponseEntity.ok(created);
        } catch (Exception e) {
            e.printStackTrace();
            return ResponseEntity.status(500).build();
        }
    }
    
    @PutMapping("/{id}")
    public ResponseEntity<?> updateSejour(@PathVariable Long id, @RequestBody CreateSejourRequest req) {
        Sejour sejour = Sejour.builder()
            .titre(req.getTitre())
            .description(req.getDescription())
            .destination(req.getDestination())
            .prixBase(req.getPrixBase())
            .dateDebut(req.getDateDebut())
            .dateFin(req.getDateFin())
            .nbJours(req.getNbJours())
            .nbMinParticipants(req.getNbMinParticipants())
            .nbMaxParticipants(req.getNbMaxParticipants())            .placesDisponibles(req.getPlacesDisponibles() > 0 ? req.getPlacesDisponibles() : req.getNbMaxParticipants())            .categorie(req.getCategorie())
            .active(req.isActive())
            .saison(req.getSaison() != null ? Saison.valueOf(req.getSaison()) : null)
            .panoramaUrl(req.getPanoramaUrl())
            .build();
        Sejour updated = sejourService.updateSejour(id, sejour);
        return ResponseEntity.ok(updated);
    }
    
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteSejour(@PathVariable Long id) {
        try {
            sejourService.deleteSejour(id);
            return ResponseEntity.noContent().build();
        } catch (Exception e) {
            return ResponseEntity.notFound().build();
        }
    }
    
    // ─── DÉPARTS / RÉSERVATION ──────────────────────────────────
    
    @GetMapping("/{id}/departs")
    public ResponseEntity<List<Map<String, Object>>> getDeparts(@PathVariable Long id) {
        return sejourService.getSejourById(id).map(sejour -> {
            List<Map<String, Object>> departs = new ArrayList<>();
            LocalDate today = LocalDate.now();
            
            // Pour chaque mois de l'année (12 mois à partir de ce mois)
            for (int m = 0; m < 12; m++) {
                LocalDate monthStart = today.plusMonths(m).withDayOfMonth(1);
                String mois = getMonthName(monthStart.getMonthValue()) + " " + monthStart.getYear();
                
                // Créneau 1 : départ le 1er, retour le 10
                LocalDate depart1 = monthStart.withDayOfMonth(1);
                departs.add(buildDepartSlot(depart1, depart1.plusDays(9), mois + " - Créneau 1 (1→10)", sejour));
                
                // Créneau 2 : départ le 20, retour le 30 (ou dernier jour si mois < 31j)
                int lastDay = monthStart.lengthOfMonth();
                int endDay = Math.min(30, lastDay);
                LocalDate depart2 = monthStart.withDayOfMonth(20);
                if (depart2.getDayOfMonth() <= lastDay - 10) {
                    departs.add(buildDepartSlot(depart2, depart2.plusDays(10), mois + " - Créneau 2 (20→" + endDay + ")", sejour));
                }
            }
            
            // Filtrer les départs déjà passés
            List<Map<String, Object>> filtered = departs.stream()
                .filter(d -> !((String)d.get("dateDepart")).isBlank())
                .collect(java.util.stream.Collectors.toList());
            
            return ResponseEntity.ok(filtered);
        }).orElse(ResponseEntity.notFound().build());
    }
    
    private Map<String, Object> buildDepartSlot(LocalDate depart, LocalDate retour, String periode, Sejour sejour) {
        LocalDate cloture = depart.minusDays(2);
        int totalReserves = reservationRepository.sumParticipantsBySejourIdAndDateDepart(sejour.getId(), depart);
        int capacite = sejour.getPlacesDisponibles() > 0 ? sejour.getPlacesDisponibles() : sejour.getNbMaxParticipants();
        int restantes = Math.max(0, capacite - totalReserves);
        Map<String, Object> slot = new LinkedHashMap<>();
        slot.put("dateDepart", depart.toString());
        slot.put("dateRetour", retour.toString());
        slot.put("dateCloture", cloture.toString());
        slot.put("periode", periode);
        slot.put("placesRestantes", restantes);
        slot.put("placesMax", capacite);
        return slot;
    }
    
    private String getMonthName(int month) {
        String[] noms = {"","Janvier","Février","Mars","Avril","Mai","Juin","Juillet","Août","Septembre","Octobre","Novembre","Décembre"};
        return noms[month];
    }

    // ─── PANORAMA PROXY (contourne CORS + upscale si besoin) ───
    @GetMapping("/panorama-proxy")
    public ResponseEntity<byte[]> proxyPanorama(@RequestParam String url, @RequestParam(defaultValue = "3") int scale) {
        try {
            java.net.URL imageUrl = new java.net.URL(url);
            java.net.HttpURLConnection conn = (java.net.HttpURLConnection) imageUrl.openConnection();
            conn.setRequestProperty("User-Agent", "Mozilla/5.0");
            conn.setConnectTimeout(10000);
            conn.setReadTimeout(15000);
            byte[] bytes = conn.getInputStream().readAllBytes();
            String contentType = conn.getContentType();
            if (contentType == null) contentType = "image/jpeg";

            // Upscale small images for better quality in 360° viewer
            if (scale > 1) {
                try {
                    java.io.ByteArrayInputStream bis = new java.io.ByteArrayInputStream(bytes);
                    java.awt.image.BufferedImage img = javax.imageio.ImageIO.read(bis);
                    if (img != null && img.getWidth() < 4000) {
                        int w = img.getWidth() * scale;
                        int h = img.getHeight() * scale;
                        java.awt.image.BufferedImage scaled = new java.awt.image.BufferedImage(w, h, java.awt.image.BufferedImage.TYPE_INT_RGB);
                        java.awt.Graphics2D g = scaled.createGraphics();
                        g.setRenderingHint(java.awt.RenderingHints.KEY_INTERPOLATION, java.awt.RenderingHints.VALUE_INTERPOLATION_BICUBIC);
                        g.setRenderingHint(java.awt.RenderingHints.KEY_RENDERING, java.awt.RenderingHints.VALUE_RENDER_QUALITY);
                        g.drawImage(img, 0, 0, w, h, null);
                        g.dispose();
                        java.io.ByteArrayOutputStream bos = new java.io.ByteArrayOutputStream();
                        javax.imageio.ImageIO.write(scaled, "jpg", bos);
                        bytes = bos.toByteArray();
                    }
                } catch (Exception ignored) {}
            }

            return ResponseEntity.ok()
                .header("Content-Type", contentType)
                .header("Access-Control-Allow-Origin", "*")
                .header("Cache-Control", "public, max-age=86400")
                .body(bytes);
        } catch (Exception e) {
            return ResponseEntity.status(500).build();
        }
    }
}
