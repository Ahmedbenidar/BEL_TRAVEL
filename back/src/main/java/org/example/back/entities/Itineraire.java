package org.example.back.entities;

import com.fasterxml.jackson.annotation.JsonBackReference;
import jakarta.persistence.*;
import lombok.*;

import java.time.LocalDate;

@Entity
@Table(name = "itineraires")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Itineraire {
    
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    
    @Column(nullable = false)
    private int jour;
    
    @Column(nullable = false, length = 100)
    private String titre;
    
    @Column(length = 1000)
    private String description;
    
    @Column(length = 500)
    private String lieuDepart;
    
    @Column(length = 500)
    private String lieuArrivee;
    
    private int dureeHeures;
    
    private int distanceKm;
    
    @Column(nullable = false)
    private LocalDate date;
    
    // Relations
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "sejour_id", nullable = false)
    @JsonBackReference
    private Sejour sejour;
}
