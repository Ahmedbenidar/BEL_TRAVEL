package org.example.back.entities;

import jakarta.persistence.*;
import lombok.*;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "sejours")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Sejour {
    
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    
    @Column(nullable = false, length = 100)
    private String titre;
    
    @Column(length = 500)
    private String description;
    
    @Column(nullable = false)
    private String destination;
    
    @Column(nullable = false)
    private BigDecimal prixBase;
    
    @Column(nullable = false)
    private LocalDate dateDebut;
    
    @Column(nullable = false)
    private LocalDate dateFin;
    
    @Column(nullable = false)
    private int nbJours;
    
    @Column(nullable = false)
    private int nbMinParticipants;
    
    @Column(nullable = false)
    private int nbMaxParticipants;
    
    @Column(nullable = false)
    private int placesDisponibles;

    @Column(nullable = false)
    private String categorie;
    
    @Column(nullable = false)
    private boolean active;

    private LocalDate dateAjout;
    
    @Enumerated(EnumType.STRING)
    @Column(length = 20)
    private Saison saison;

    @Column(length = 1000)
    private String panoramaUrl;
    
    // Relations
    @OneToMany(mappedBy = "sejour", cascade = CascadeType.ALL, orphanRemoval = true)
    private List<Image> images = new ArrayList<>();
    
    @OneToMany(mappedBy = "sejour", cascade = CascadeType.ALL, orphanRemoval = true)
    private List<Itineraire> itineraryaires = new ArrayList<>();
    
    @OneToMany(mappedBy = "sejour", cascade = CascadeType.ALL, orphanRemoval = true)
    private List<Avis> avis = new ArrayList<>();
    
    @OneToMany(mappedBy = "sejour", cascade = CascadeType.ALL, orphanRemoval = true)
    private List<Favori> favoris = new ArrayList<>();
    
    @OneToMany(mappedBy = "sejour", cascade = CascadeType.ALL, orphanRemoval = true)
    private List<Devis> devis = new ArrayList<>();
}
