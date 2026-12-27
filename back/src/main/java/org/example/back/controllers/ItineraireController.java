package org.example.back.controllers;

import org.example.back.entities.Itineraire;
import org.example.back.entities.Sejour;
import org.example.back.repositories.ItineraireRepository;
import org.example.back.repositories.SejourRepository;
import org.example.back.services.ItineraireService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/itineraires")
@CrossOrigin(origins = {"http://localhost:3000", "http://localhost:3001", "http://localhost:5173"})
public class ItineraireController {
    
    @Autowired
    private ItineraireService itineraireService;
    @Autowired
    private ItineraireRepository itineraireRepository;
    @Autowired
    private SejourRepository sejourRepository;
    
    @GetMapping
    public List<Itineraire> getAllItineraires() {
        return itineraireService.getAllItineraires();
    }
    
    @GetMapping("/sejour/{sejourId}")
    public List<Itineraire> getItinerairesBySejour(@PathVariable Long sejourId) {
        return itineraireService.getItinerairesBySejour(sejourId);
    }
    
    @GetMapping("/{id}")
    public ResponseEntity<Itineraire> getItineraireById(@PathVariable Long id) {
        return itineraireService.getItineraireById(id)
            .map(ResponseEntity::ok)
            .orElse(ResponseEntity.notFound().build());
    }
    
    @PostMapping("/batch/{sejourId}")
    public ResponseEntity<?> saveItineraires(@PathVariable Long sejourId, @RequestBody List<Map<String, Object>> items) {
        try {
            Sejour sejour = sejourRepository.findById(sejourId)
                .orElseThrow(() -> new RuntimeException("Sejour not found"));
            
            // Delete existing itineraires
            List<Itineraire> existing = itineraireRepository.findBySejourId(sejourId);
            itineraireRepository.deleteAll(existing);
            
            // Save new ones
            List<Itineraire> saved = new ArrayList<>();
            for (Map<String, Object> item : items) {
                Itineraire it = Itineraire.builder()
                    .jour(Integer.parseInt(item.get("jour").toString()))
                    .titre((String) item.getOrDefault("titre", "Jour " + item.get("jour")))
                    .description((String) item.getOrDefault("description", ""))
                    .lieuDepart((String) item.getOrDefault("lieuDepart", ""))
                    .lieuArrivee((String) item.getOrDefault("lieuArrivee", ""))
                    .date(sejour.getDateDebut() != null ? sejour.getDateDebut().plusDays(Integer.parseInt(item.get("jour").toString()) - 1) : java.time.LocalDate.now())
                    .sejour(sejour)
                    .build();
                saved.add(itineraireRepository.save(it));
            }
            
            Map<String, Object> resp = new LinkedHashMap<>();
            resp.put("status", "ok");
            resp.put("count", saved.size());
            return ResponseEntity.ok(resp);
        } catch (Exception e) {
            e.printStackTrace();
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }
}
