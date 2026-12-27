package org.example.back.controllers;

import org.example.back.dto.AdminStats;
import org.example.back.entities.*;
import org.example.back.repositories.*;
import org.example.back.services.SejourService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.*;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/admin")
@CrossOrigin(origins = {"http://localhost:3000", "http://localhost:3001", "http://localhost:5173"})
public class AdminController {

    @Autowired private SejourRepository sejourRepository;
    @Autowired private DevisRepository devisRepository;
    @Autowired private UtilisateurRepository utilisateurRepository;
    @Autowired private ReservationRepository reservationRepository;
    @Autowired private SejourService sejourService;

    // ─── KPI / STATS ────────────────────────────────────────────────

    @GetMapping("/stats")
    public ResponseEntity<AdminStats> getStats() {
        long voyagesActifs = sejourRepository.countByActiveTrue();
        long devisEnAttente = devisRepository.countByEtatIn(
            List.of(EtatDevis.NEW, EtatDevis.IN_PROGRESS));
        long totalDevis = devisRepository.count();
        long devisConfirmes = devisRepository.countByEtat(EtatDevis.CONFIRMED);
        double tauxConversion = totalDevis > 0
            ? Math.round(((double) devisConfirmes / totalDevis) * 10000.0) / 100.0
            : 0.0;

        long visitesDuMois = 3200L; // placeholder – intégrer analytics plus tard
        long nouveauxClients = utilisateurRepository.countByDateInscriptionAfter(
            LocalDate.now().minusMonths(1));

        AdminStats stats = AdminStats.builder()
            .voyagesActifs(voyagesActifs)
            .devisEnAttente(devisEnAttente)
            .tauxConversion(tauxConversion)
            .visitesDuMois(visitesDuMois)
            .nouveauxClients(nouveauxClients)
            .build();

        return ResponseEntity.ok(stats);
    }

    // ─── DERNIERS DEVIS ────────────────────────────────────────────

    @GetMapping("/devis/recent")
    public ResponseEntity<List<Map<String, Object>>> getRecentDevis() {
        List<Devis> devis = devisRepository.findTop10ByOrderByDateDemandeDesc();
        List<Map<String, Object>> result = devis.stream().map(d -> {
            Map<String, Object> m = new LinkedHashMap<>();
            m.put("id", d.getId());
            m.put("reference", d.getReference());
            m.put("dateDemande", d.getDateDemande());
            m.put("etat", d.getEtat().name());
            m.put("destination", d.getSejour() != null ? d.getSejour().getDestination() : "N/A");
            m.put("nomClient", d.getUtilisateur() != null
                ? d.getUtilisateur().getPrenom() + " " + d.getUtilisateur().getNom()
                : "N/A");
            m.put("emailClient", d.getUtilisateur() != null ? d.getUtilisateur().getEmail() : null);
            return m;
        }).collect(Collectors.toList());
        return ResponseEntity.ok(result);
    }

    // ─── TOP DESTINATIONS ──────────────────────────────────────────

    @GetMapping("/stats/destinations")
    public ResponseEntity<List<Map<String, Object>>> getTopDestinations() {
        List<Object[]> rows = devisRepository.countByDestination();
        List<Map<String, Object>> result = new java.util.ArrayList<>();
        
        if (rows != null && !rows.isEmpty()) {
            result = rows.stream().map(row -> {
                Map<String, Object> m = new LinkedHashMap<>();
                m.put("destination", row[0]);
                m.put("count", row[1]);
                return m;
            }).collect(Collectors.toList());
        } else {
            // Fallback: use actual voyage data grouped by destination
            Map<String, Long> destCount = sejourService.getAllSejours().stream()
                .collect(Collectors.groupingBy(Sejour::getDestination, Collectors.counting()));
            result = destCount.entrySet().stream()
                .sorted(Map.Entry.<String, Long>comparingByValue().reversed())
                .limit(8)
                .map(e -> {
                    Map<String, Object> m = new LinkedHashMap<>();
                    m.put("destination", e.getKey());
                    m.put("count", e.getValue());
                    return m;
                }).collect(Collectors.toList());
        }
        return ResponseEntity.ok(result);
    }

    // ─── BUDGET DISTRIBUTION ───────────────────────────────────────

    @GetMapping("/stats/budgets")
    public ResponseEntity<Map<String, Object>> getBudgetDistribution() {
        List<Sejour> sejours = sejourService.getAllSejours();
        int low = 0, mid = 0, high = 0, premium = 0;
        for (Sejour s : sejours) {
            BigDecimal p = s.getPrixBase();
            if (p == null) continue;
            int price = p.intValue();
            if (price < 6000) low++;
            else if (price < 13000) mid++;
            else if (price < 22000) high++;
            else premium++;
        }
        Map<String, Object> result = new LinkedHashMap<>();
        Map<String, Object> lowMap = new LinkedHashMap<>(); lowMap.put("label", "Moins de 6000 MAD"); lowMap.put("count", low); lowMap.put("color", "#10b981");
        Map<String, Object> midMap = new LinkedHashMap<>(); midMap.put("label", "6000 - 13000 MAD"); midMap.put("count", mid); midMap.put("color", "#3b82f6");
        Map<String, Object> highMap = new LinkedHashMap<>(); highMap.put("label", "13000 - 22000 MAD"); highMap.put("count", high); highMap.put("color", "#f59e0b");
        Map<String, Object> premMap = new LinkedHashMap<>(); premMap.put("label", "Plus de 22000 MAD"); premMap.put("count", premium); premMap.put("color", "#8b5cf6");
        result.put("low", lowMap);
        result.put("mid", midMap);
        result.put("high", highMap);
        result.put("premium", premMap);
        return ResponseEntity.ok(result);
    }

    // ─── GESTION DEVIS ─────────────────────────────────────────────

    @GetMapping("/devis")
    public ResponseEntity<List<Map<String, Object>>> getAllDevis(
            @RequestParam(required = false) String search,
            @RequestParam(required = false) EtatDevis etat,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate from,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate to) {

        List<Devis> all = devisRepository.findAll();
        // filtre manuel simple
        var stream = all.stream();

        if (search != null && !search.isBlank()) {
            String s = search.toLowerCase();
            stream = stream.filter(d ->
                d.getReference().toLowerCase().contains(s) ||
                (d.getUtilisateur() != null && (d.getUtilisateur().getNom() + " " + d.getUtilisateur().getPrenom()).toLowerCase().contains(s)) ||
                (d.getSejour() != null && d.getSejour().getDestination().toLowerCase().contains(s)));
        }
        if (etat != null) {
            stream = stream.filter(d -> d.getEtat() == etat);
        }
        if (from != null) stream = stream.filter(d -> !d.getDateDemande().isBefore(from));
        if (to != null) stream = stream.filter(d -> !d.getDateDemande().isAfter(to));

        List<Map<String, Object>> result = stream.map(d -> {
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
            if (d.getUtilisateur() != null) {
                m.put("utilisateurId", d.getUtilisateur().getId());
                m.put("nomClient", d.getUtilisateur().getPrenom() + " " + d.getUtilisateur().getNom());
                m.put("emailClient", d.getUtilisateur().getEmail());
                m.put("telephoneClient", d.getUtilisateur().getTelephone());
            }
            return m;
        }).collect(Collectors.toList());

        return ResponseEntity.ok(result);
    }

    @GetMapping("/devis/{id}")
    public ResponseEntity<Map<String, Object>> getDevisDetail(@PathVariable Long id) {
        return devisRepository.findById(id).map(d -> {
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
            if (d.getUtilisateur() != null) {
                m.put("utilisateurId", d.getUtilisateur().getId());
                m.put("nomClient", d.getUtilisateur().getPrenom() + " " + d.getUtilisateur().getNom());
                m.put("emailClient", d.getUtilisateur().getEmail());
                m.put("telephoneClient", d.getUtilisateur().getTelephone());
                m.put("adresseClient", d.getUtilisateur().getAdresse());
            }
            return ResponseEntity.ok(m);
        }).orElse(ResponseEntity.notFound().build());
    }

    @PutMapping("/devis/{id}/etat")
    public ResponseEntity<Map<String, Object>> updateDevisEtat(@PathVariable Long id, @RequestBody Map<String, String> body) {
        return devisRepository.findById(id).map(d -> {
            d.setEtat(EtatDevis.valueOf(body.get("etat")));
            devisRepository.save(d);
            Map<String, Object> resp = new LinkedHashMap<>();
            resp.put("status", "ok");
            resp.put("newEtat", d.getEtat().name());
            return ResponseEntity.ok(resp);
        }).orElse(ResponseEntity.notFound().build());
    }

    // ─── GESTION CLIENTS ───────────────────────────────────────────

    @GetMapping("/clients")
    public ResponseEntity<List<Map<String, Object>>> getAllClients(
            @RequestParam(required = false) String search) {
        var stream = utilisateurRepository.findAll().stream();
        if (search != null && !search.isBlank()) {
            String s = search.toLowerCase();
            stream = stream.filter(u ->
                u.getEmail().toLowerCase().contains(s) ||
                u.getNom().toLowerCase().contains(s) ||
                u.getPrenom().toLowerCase().contains(s));
        }
        List<Map<String, Object>> result = stream.map(u -> {
            Map<String, Object> m = new LinkedHashMap<>();
            m.put("id", u.getId());
            m.put("nom", u.getNom());
            m.put("prenom", u.getPrenom());
            m.put("email", u.getEmail());
            m.put("telephone", u.getTelephone());
            m.put("dateInscription", u.getDateInscription());
            m.put("role", u.getRole().name());
            m.put("nbDevis", devisRepository.countByUtilisateurId(u.getId()));
            return m;
        }).collect(Collectors.toList());
        return ResponseEntity.ok(result);
    }

    @GetMapping("/clients/{id}")
    public ResponseEntity<Map<String, Object>> getClientDetail(@PathVariable Long id) {
        return utilisateurRepository.findById(id).map(u -> {
            Map<String, Object> m = new LinkedHashMap<>();
            m.put("id", u.getId());
            m.put("nom", u.getNom());
            m.put("prenom", u.getPrenom());
            m.put("email", u.getEmail());
            m.put("telephone", u.getTelephone());
            m.put("adresse", u.getAdresse());
            m.put("ville", u.getVille());
            m.put("codePostal", u.getCodePostal());
            m.put("pays", u.getPays());
            m.put("dateInscription", u.getDateInscription());
            m.put("role", u.getRole().name());

            List<Devis> devis = devisRepository.findByUtilisateurId(u.getId());
            List<Map<String, Object>> devisList = devis.stream().map(d -> {
                Map<String, Object> dm = new LinkedHashMap<>();
                dm.put("id", d.getId());
                dm.put("reference", d.getReference());
                dm.put("dateDemande", d.getDateDemande());
                dm.put("destination", d.getSejour() != null ? d.getSejour().getDestination() : null);
                dm.put("etat", d.getEtat().name());
                dm.put("prixTotal", d.getPrixTotal());
                return dm;
            }).collect(Collectors.toList());
            m.put("devis", devisList);

            return ResponseEntity.ok(m);
        }).orElse(ResponseEntity.notFound().build());
    }

    @PutMapping("/clients/{id}")
    public ResponseEntity<Map<String, Object>> updateClient(
            @PathVariable Long id, @RequestBody Map<String, String> body) {
        return utilisateurRepository.findById(id).map(u -> {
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
            resp.put("message", "Client mis à jour");
            return ResponseEntity.ok(resp);
        }).orElse(ResponseEntity.notFound().build());
    }

    @DeleteMapping("/clients/{id}")
    public ResponseEntity<Map<String, Object>> deleteClient(@PathVariable Long id) {
        if (!utilisateurRepository.existsById(id)) {
            return ResponseEntity.notFound().build();
        }
        utilisateurRepository.deleteById(id);
        Map<String, Object> resp = new LinkedHashMap<>();
        resp.put("status", "ok");
        resp.put("message", "Client supprimé");
        return ResponseEntity.ok(resp);
    }

    // ─── RÉSERVATIONS ──────────────────────────────────────────

    @GetMapping("/reservations")
    public ResponseEntity<List<Map<String, Object>>> getAllReservations() {
        List<Reservation> resas = reservationRepository.findAll();
        List<Map<String, Object>> result = resas.stream().map(r -> {
            Map<String, Object> m = new LinkedHashMap<>();
            m.put("id", r.getId());
            m.put("reference", r.getReference());
            m.put("nomClient", r.getNomClient());
            m.put("emailClient", r.getEmailClient());
            m.put("telephoneClient", r.getTelephoneClient());
            m.put("nbParticipants", r.getNbParticipants());
            m.put("montantTotal", r.getMontantTotal());
            m.put("dateDepart", r.getDateDepart());
            m.put("dateRetour", r.getDateRetour());
            m.put("etat", r.getEtat().name());
            m.put("dateReservation", r.getDateReservation());
            m.put("carteDerniersChiffres", r.getCarteDerniersChiffres());
            m.put("titulaireCarte", r.getTitulaireCarte());
            m.put("sejourTitre", r.getSejour() != null ? r.getSejour().getTitre() : null);
            m.put("destination", r.getSejour() != null ? r.getSejour().getDestination() : null);
            return m;
        }).collect(Collectors.toList());
        return ResponseEntity.ok(result);
    }

    @GetMapping("/reservations/recent")
    public ResponseEntity<List<Map<String, Object>>> getRecentReservations() {
        List<Reservation> resas = reservationRepository.findTop10ByOrderByDateReservationDesc();
        List<Map<String, Object>> result = resas.stream().map(r -> {
            Map<String, Object> m = new LinkedHashMap<>();
            m.put("id", r.getId());
            m.put("reference", r.getReference());
            m.put("nomClient", r.getNomClient());
            m.put("destination", r.getSejour() != null ? r.getSejour().getDestination() : null);
            m.put("montantTotal", r.getMontantTotal());
            m.put("dateReservation", r.getDateReservation());
            m.put("etat", r.getEtat().name());
            return m;
        }).collect(Collectors.toList());
        return ResponseEntity.ok(result);
    }
}
