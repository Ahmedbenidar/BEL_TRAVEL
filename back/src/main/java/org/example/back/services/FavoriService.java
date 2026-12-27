package org.example.back.services;

import org.example.back.entities.Favori;
import org.example.back.repositories.FavoriRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

@Service
public class FavoriService {
    
    @Autowired
    private FavoriRepository favoriRepository;
    
    public List<Favori> getAllFavoris() {
        return favoriRepository.findAll();
    }
    
    public List<Favori> getFavorisByUtilisateur(Long utilisateurId) {
        return favoriRepository.findByUtilisateurId(utilisateurId);
    }
    
    public Optional<Favori> getFavoriById(Long id) {
        return favoriRepository.findById(id);
    }
    
    public Favori createFavori(Favori favori) {
        favori.setDateAjout(LocalDate.now());
        return favoriRepository.save(favori);
    }
    
    public void deleteFavori(Long id) {
        favoriRepository.deleteById(id);
    }
    
    public void removeFromFavoris(Long utilisateurId, Long sejourId) {
        Favori favori = favoriRepository.findByUtilisateurIdAndSejourId(utilisateurId, sejourId)
            .orElseThrow(() -> new RuntimeException("Favori not found"));
        favoriRepository.delete(favori);
    }
    
    public boolean isInFavoris(Long utilisateurId, Long sejourId) {
        return favoriRepository.existsByUtilisateurIdAndSejourId(utilisateurId, sejourId);
    }
}
