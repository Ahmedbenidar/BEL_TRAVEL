package org.example.back.entities;

import jakarta.persistence.*;
import lombok.*;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Entity
@Table(name = "reservations")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Reservation {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, unique = true, length = 50)
    private String reference;

    @Column(nullable = false)
    private String nomClient;

    @Column(nullable = false)
    private String emailClient;

    @Column(nullable = false)
    private String telephoneClient;

    @Column(nullable = false)
    private int nbParticipants;

    @Column(nullable = false)
    private BigDecimal montantTotal;

    @Column(nullable = false)
    private LocalDate dateDepart;

    @Column(nullable = false)
    private LocalDate dateRetour;

    @Enumerated(EnumType.STRING)
    @Column(length = 20, nullable = false)
    private EtatReservation etat; // EN_ATTENTE, CONFIRMEE, ANNULEE

    @Column(nullable = false)
    private LocalDateTime dateReservation;

    // Payment info
    @Column(length = 4)
    private String carteDerniersChiffres;

    @Column(length = 50)
    private String titulaireCarte;

    // Relations
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "sejour_id", nullable = false)
    private Sejour sejour;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "utilisateur_id")
    private Utilisateur utilisateur;
}
