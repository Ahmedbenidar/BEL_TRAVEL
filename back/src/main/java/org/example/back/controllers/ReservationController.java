package org.example.back.controllers;

import org.example.back.entities.*;
import org.example.back.repositories.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.*;

@RestController
@RequestMapping("/api/reservations")
@CrossOrigin(origins = {"http://localhost:3000", "http://localhost:3001", "http://localhost:5173"})
public class ReservationController {

    @Autowired private ReservationRepository reservationRepository;
    @Autowired private SejourRepository sejourRepository;
    @Autowired private UtilisateurRepository utilisateurRepository;
    @Autowired private CouponRepository couponRepository;

    @PostMapping
    public ResponseEntity<Map<String, Object>> createReservation(@RequestBody Map<String, Object> body) {
        try {
            Long sejourId = Long.valueOf(body.get("sejourId").toString());
            Sejour sejour = sejourRepository.findById(sejourId)
                .orElseThrow(() -> new RuntimeException("Sejour not found"));

            // ─── CHECK PLACES DISPONIBLES ───
            int nbParticipants = Integer.parseInt(body.getOrDefault("nbParticipants", "1").toString());
            LocalDate dateDepart = LocalDate.parse(body.get("dateDepart").toString());
            int totalReserves = reservationRepository.sumParticipantsBySejourIdAndDateDepart(sejourId, dateDepart);
            int capacite = sejour.getPlacesDisponibles() > 0 ? sejour.getPlacesDisponibles() : sejour.getNbMaxParticipants();
            int restantes = capacite - totalReserves;
            if (nbParticipants > restantes) {
                return ResponseEntity.badRequest().body(Map.of("error",
                    "Plus que " + restantes + " place(s) disponible(s) pour ce créneau. Vous en demandez " + nbParticipants + "."));
            }

            // Card validation
            String cardNumber = (String) body.get("cardNumber");
            String cardExpiry = (String) body.get("cardExpiry");
            String cardCvv = (String) body.get("cardCvv");
            String cardHolder = (String) body.get("cardHolder");

            // Card type detection & validation
            if (cardNumber == null || !cardNumber.matches("\\d{16}")) {
                return ResponseEntity.badRequest().body(Map.of("error", "Numéro de carte invalide (16 chiffres requis)"));
            }
            String cardType = detectCardType(cardNumber);
            if (cardType == null) {
                return ResponseEntity.badRequest().body(Map.of("error", "Type de carte non supporté. Nous acceptons Visa et Mastercard uniquement."));
            }
            // Validate expiry (MM/YY format, not expired)
            if (cardExpiry == null || !cardExpiry.matches("\\d{2}/\\d{2}")) {
                return ResponseEntity.badRequest().body(Map.of("error", "Date d'expiration invalide (format MM/AA)"));
            }
            int expMonth = Integer.parseInt(cardExpiry.substring(0, 2));
            int expYear = 2000 + Integer.parseInt(cardExpiry.substring(3, 5));
            LocalDate expiryDate = LocalDate.of(expYear, expMonth, 1).plusMonths(1).minusDays(1);
            if (expiryDate.isBefore(LocalDate.now())) {
                return ResponseEntity.badRequest().body(Map.of("error", "Carte expirée"));
            }
            // Validate CVV
            if (cardCvv == null || !cardCvv.matches("\\d{3,4}")) {
                return ResponseEntity.badRequest().body(Map.of("error", "CVV invalide (3 ou 4 chiffres)"));
            }

            // Simulate payment processing (1.5s delay)
            Thread.sleep(1500);

            // Create reservation
            Reservation r = Reservation.builder()
                .reference("RES-" + LocalDate.now().getYear() + "-" + UUID.randomUUID().toString().substring(0, 8).toUpperCase())
                .nomClient((String) body.getOrDefault("nomClient", ""))
                .emailClient((String) body.getOrDefault("emailClient", ""))
                .telephoneClient((String) body.getOrDefault("telephoneClient", ""))
                .nbParticipants(nbParticipants)
                .montantTotal(new BigDecimal(body.getOrDefault("montantTotal", "0").toString()))
                .dateDepart(dateDepart)
                .dateRetour(LocalDate.parse(body.get("dateRetour").toString()))
                .etat(EtatReservation.CONFIRMEE)
                .dateReservation(LocalDateTime.now())
                .carteDerniersChiffres(cardNumber.substring(12))
                .titulaireCarte(cardHolder)
                .sejour(sejour)
                .build();

            // Link user if provided
            if (body.containsKey("utilisateurId") && body.get("utilisateurId") != null) {
                Long uid = Long.valueOf(body.get("utilisateurId").toString());
                utilisateurRepository.findById(uid).ifPresent(r::setUtilisateur);
            }

            reservationRepository.save(r);

            // ─── MARK COUPON AS USED ───
            String couponCode = (String) body.get("couponCode");
            if (couponCode != null && !couponCode.isBlank()) {
                couponRepository.findByCode(couponCode.toUpperCase()).ifPresent(c -> {
                    c.setUtilise(true);
                    couponRepository.save(c);
                });
            }

            // ─── LOYALTY POINTS ───
            if (r.getUtilisateur() != null) {
                Utilisateur u = r.getUtilisateur();
                int pointsGagnes = r.getMontantTotal().intValue(); // 1€ = 1 point
                u.setPoints(u.getPoints() + pointsGagnes);
                // Determine loyalty tier based on reservation count
                long nbReservations = reservationRepository.countByUtilisateurId(u.getId());
                if (nbReservations >= 10) u.setNiveauFidelite(NiveauFidelite.PLATINE);
                else if (nbReservations >= 5) u.setNiveauFidelite(NiveauFidelite.OR);
                else if (nbReservations >= 3) u.setNiveauFidelite(NiveauFidelite.ARGENT);
                else u.setNiveauFidelite(NiveauFidelite.BRONZE);
                utilisateurRepository.save(u);
            }

            Map<String, Object> resp = new LinkedHashMap<>();
            resp.put("status", "ok");
            resp.put("id", r.getId());
            resp.put("reference", r.getReference());
            resp.put("cardType", cardType);
            resp.put("message", "Réservation confirmée !");
            return ResponseEntity.ok(resp);
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
            return ResponseEntity.status(500).body(Map.of("error", "Erreur serveur"));
        } catch (Exception e) {
            e.printStackTrace();
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }

    private String detectCardType(String number) {
        if (number == null || number.length() < 2) return null;
        if (number.startsWith("4")) return "Visa";
        if (number.matches("^5[1-5].*") || number.matches("^2(2[2-9]|[3-6]\\d|7[0-2]).*")) return "Mastercard";
        return null;
    }

    @GetMapping("/utilisateur/{userId}")
    public ResponseEntity<List<Reservation>> getByUser(@PathVariable Long userId) {
        return ResponseEntity.ok(reservationRepository.findByUtilisateurId(userId));
    }

    @GetMapping(value = "/{id}/planning", produces = "text/html;charset=UTF-8")
    public ResponseEntity<String> getPlanningHtml(@PathVariable Long id) {
        return reservationRepository.findById(id).map(r -> {
            StringBuilder html = new StringBuilder();
            html.append("<!DOCTYPE html><html lang='fr'><head><meta charset='UTF-8'><title>Planning ").append(r.getReference()).append("</title>");
            html.append("<style>");
            html.append("*{margin:0;padding:0;box-sizing:border-box}body{font-family:Arial,Helvetica,sans-serif;padding:40px;color:#1e293b;max-width:800px;margin:auto}");
            html.append(".header{text-align:center;border-bottom:3px solid #1e40af;padding-bottom:15px;margin-bottom:25px}");
            html.append(".header h1{color:#1e40af;font-size:28px}.header p{color:#64748b;font-size:12px}");
            html.append(".ref{color:#1e40af;font-size:18px;font-weight:bold;margin-bottom:20px}");
            html.append("h2{font-size:14px;color:#1e40af;border-bottom:1px solid #e2e8f0;padding-bottom:5px;margin:20px 0 10px;text-transform:uppercase;letter-spacing:1px}");
            html.append(".row{display:flex;justify-content:space-between;padding:4px 0;font-size:13px}");
            html.append(".row span:first-child{color:#64748b}.row span:last-child{font-weight:600}");
            html.append(".planning-day{background:#f1f5f9;border-radius:8px;padding:10px 15px;margin:8px 0}");
            html.append(".planning-day .day-num{font-weight:bold;color:#1e40af;font-size:14px}");
            html.append(".planning-day .day-desc{color:#475569;font-size:12px;margin-top:4px}");
            html.append(".total{background:#eff6ff;border-radius:12px;padding:15px;text-align:center;margin-top:20px}");
            html.append(".total .amount{font-size:28px;font-weight:bold;color:#1e40af}");
            html.append(".footer{text-align:center;color:#94a3b8;font-size:10px;margin-top:30px;border-top:1px solid #e2e8f0;padding-top:15px}");
            html.append("@media print{body{padding:20px}.no-print{display:none}}");
            html.append("</style></head><body>");

            // Header
            html.append("<div class='header'><h1>BEL VOYAGE</h1><p>Agence de voyage internationale agréée N°12/2024</p></div>");
            html.append("<div class='ref'>Réservation : ").append(r.getReference()).append("</div>");

            // Client
            html.append("<h2>Informations Client</h2>");
            html.append("<div class='row'><span>Nom</span><span>").append(r.getNomClient()).append("</span></div>");
            html.append("<div class='row'><span>Email</span><span>").append(r.getEmailClient()).append("</span></div>");
            html.append("<div class='row'><span>Téléphone</span><span>").append(r.getTelephoneClient()).append("</span></div>");

            // Voyage
            html.append("<h2>Détails du Voyage</h2>");
            if (r.getSejour() != null) {
                html.append("<div class='row'><span>Voyage</span><span>").append(r.getSejour().getTitre()).append("</span></div>");
                html.append("<div class='row'><span>Destination</span><span>").append(r.getSejour().getDestination()).append("</span></div>");
                html.append("<div class='row'><span>Catégorie</span><span>").append(r.getSejour().getCategorie()).append("</span></div>");
            }
            java.time.format.DateTimeFormatter dtf = java.time.format.DateTimeFormatter.ofPattern("EEEE dd MMMM yyyy");
            html.append("<div class='row'><span>Départ</span><span>").append(r.getDateDepart().format(dtf)).append("</span></div>");
            html.append("<div class='row'><span>Retour</span><span>").append(r.getDateRetour().format(dtf)).append("</span></div>");
            html.append("<div class='row'><span>Participants</span><span>").append(r.getNbParticipants()).append(" personne(s)</span></div>");

            // Planning
            html.append("<h2>Planning du Voyage</h2>");
            if (r.getSejour() != null && r.getSejour().getItineraryaires() != null && !r.getSejour().getItineraryaires().isEmpty()) {
                r.getSejour().getItineraryaires().forEach(it -> {
                    html.append("<div class='planning-day'>");
                    html.append("<div class='day-num'>Jour ").append(it.getJour()).append(" — ").append(it.getTitre()).append("</div>");
                    if (it.getDescription() != null) html.append("<div class='day-desc'>").append(it.getDescription()).append("</div>");
                    html.append("</div>");
                });
            } else {
                int nbJours = r.getSejour() != null ? r.getSejour().getNbJours() : (int) java.time.temporal.ChronoUnit.DAYS.between(r.getDateDepart(), r.getDateRetour());
                for (int j = 1; j <= nbJours && j <= 14; j++) {
                    html.append("<div class='planning-day'><div class='day-num'>Jour ").append(j).append("</div>");
                    html.append("<div class='day-desc'>Programme et activités selon l'itinéraire du voyage.</div></div>");
                }
            }

            // Payment
            html.append("<h2>Paiement</h2>");
            html.append("<div class='row'><span>Montant payé</span><span>").append(r.getMontantTotal()).append("€</span></div>");
            html.append("<div class='row'><span>Carte</span><span>**** **** **** ").append(r.getCarteDerniersChiffres()).append("</span></div>");
            html.append("<div class='row'><span>Statut</span><span style='color:#16a34a'>CONFIRMÉE</span></div>");

            html.append("<div class='total'><div style='font-size:12px;color:#64748b'>Total payé</div><div class='amount'>").append(r.getMontantTotal()).append("€</div></div>");
            html.append("<div class='footer'>BEL Voyage — Agence agréée N°12/2024 — Marrakech, Maroc<br>Tél: +212 5 24 XX XX XX — contact@belvoyage.ma</div>");
            html.append("<div class='no-print' style='text-align:center;margin-top:20px'><button onclick='window.print()' style='padding:10px 30px;background:#1e40af;color:white;border:none;border-radius:8px;font-size:14px;cursor:pointer;font-weight:bold'>🖨️ Imprimer / Télécharger PDF</button></div>");

            html.append("</body></html>");
            return ResponseEntity.ok(html.toString());
        }).orElse(ResponseEntity.notFound().build());
    }

    @GetMapping("/coupon/validate")
    public ResponseEntity<Map<String, Object>> validateCoupon(@RequestParam String code) {
        var coupon = couponRepository.findByCode(code.toUpperCase());
        if (coupon.isEmpty()) {
            return ResponseEntity.badRequest().body(Map.of("error", "Code coupon invalide"));
        }
        Coupon c = coupon.get();
        if (c.isUtilise()) {
            return ResponseEntity.badRequest().body(Map.of("error", "Ce coupon a déjà été utilisé"));
        }
        if (c.getDateExpiration().isBefore(LocalDateTime.now())) {
            return ResponseEntity.badRequest().body(Map.of("error", "Ce coupon a expiré"));
        }
        Map<String, Object> resp = new LinkedHashMap<>();
        resp.put("valide", true);
        resp.put("valeur", c.getValeur());
        resp.put("code", c.getCode());
        resp.put("id", c.getId());
        return ResponseEntity.ok(resp);
    }
}
