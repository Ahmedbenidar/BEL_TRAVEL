package org.example.back.repositories;

import org.example.back.entities.Image;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface ImageRepository extends JpaRepository<Image, Long> {
    
    List<Image> findBySejourId(Long sejourId);
    
    List<Image> findBySejourIdAndPrincipaleTrue(Long sejourId);
    
    List<Image> findByUtilisateurId(Long utilisateurId);
}
