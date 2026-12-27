package org.example.back.repositories;

import org.example.back.entities.Reservation;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.util.List;

@Repository
public interface ReservationRepository extends JpaRepository<Reservation, Long> {
    List<Reservation> findByUtilisateurId(Long utilisateurId);
    List<Reservation> findBySejourId(Long sejourId);
    List<Reservation> findTop10ByOrderByDateReservationDesc();
    long countByUtilisateurId(Long utilisateurId);
    
    @Query("SELECT COALESCE(SUM(r.nbParticipants), 0) FROM Reservation r WHERE r.sejour.id = :sejourId AND r.etat = 'CONFIRMEE'")
    int sumParticipantsBySejourId(@Param("sejourId") Long sejourId);

    @Query("SELECT COALESCE(SUM(r.nbParticipants), 0) FROM Reservation r WHERE r.sejour.id = :sejourId AND r.dateDepart = :dateDepart AND r.etat = 'CONFIRMEE'")
    int sumParticipantsBySejourIdAndDateDepart(@Param("sejourId") Long sejourId, @Param("dateDepart") LocalDate dateDepart);
}
