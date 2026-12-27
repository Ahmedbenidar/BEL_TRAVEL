package org.example.back.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class AdminStats {
    private long voyagesActifs;
    private long devisEnAttente;
    private double tauxConversion;
    private long visitesDuMois;
    private long nouveauxClients;
}
