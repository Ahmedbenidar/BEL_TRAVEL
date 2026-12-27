package org.example.back.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.time.LocalDate;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class CreateSejourRequest {
    private String titre;
    private String description;
    private String destination;
    private BigDecimal prixBase;
    private LocalDate dateDebut;
    private LocalDate dateFin;
    private int nbJours;
    private int nbMinParticipants;
    private int nbMaxParticipants;
    private int placesDisponibles;
    private String categorie;
    private boolean active;
    private String saison; // BASSE, MOYENNE, HAUTE
    private String panoramaUrl;
}