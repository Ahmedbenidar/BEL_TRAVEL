package org.example.back;

import org.example.back.entities.Sejour;
import org.example.back.repositories.SejourRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

import java.math.BigDecimal;

@Configuration
public class DataLoader {

    @Bean
    CommandLineRunner loadData(SejourRepository sejourRepository) {
        return args -> {
            if (sejourRepository.count() == 0) {
                // ─── AFRIQUE ───
                Sejour s1 = Sejour.builder()
                    .titre("Égypte : Caire & Croisière Nil - 11 jours")
                    .description("Pyramides, musée du Caire et croisière de Louxor à Assouan en 5★. Vol inclus.")
                    .destination("Le Caire")
                    .prixBase(new BigDecimal("1499.00"))
                    .dateDebut(java.time.LocalDate.now().plusDays(50)).dateFin(java.time.LocalDate.now().plusDays(61))
                    .nbJours(11).nbMinParticipants(2).nbMaxParticipants(22)
                    .categorie("Circuit").active(true).saison(org.example.back.entities.Saison.MOYENNE).build();

                Sejour s2 = Sejour.builder()
                    .titre("Safari Tanzanie & Zanzibar - 10 jours")
                    .description("Serengeti, cratère du Ngorongoro et plages paradisiaques de Zanzibar.")
                    .destination("Tanzanie")
                    .prixBase(new BigDecimal("2199.00"))
                    .dateDebut(java.time.LocalDate.now().plusDays(60)).dateFin(java.time.LocalDate.now().plusDays(70))
                    .nbJours(10).nbMinParticipants(2).nbMaxParticipants(16)
                    .categorie("Safari").active(true).saison(org.example.back.entities.Saison.HAUTE).build();

                Sejour s3 = Sejour.builder()
                    .titre("Afrique du Sud : Le Cap & Safari - 9 jours")
                    .description("Le Cap, route des vins, parc Kruger. Un voyage inoubliable au bout du monde.")
                    .destination("Le Cap")
                    .prixBase(new BigDecimal("1899.00"))
                    .dateDebut(java.time.LocalDate.now().plusDays(45)).dateFin(java.time.LocalDate.now().plusDays(54))
                    .nbJours(9).nbMinParticipants(2).nbMaxParticipants(18)
                    .categorie("Aventure").active(true).saison(org.example.back.entities.Saison.MOYENNE).build();

                // ─── ASIE ───
                Sejour s4 = Sejour.builder()
                    .titre("Bali & Kuala Lumpur - 10 jours")
                    .description("Temples sacrés, rizières d'Ubud et skyline de Kuala Lumpur. Vol inclus.")
                    .destination("Bali")
                    .prixBase(new BigDecimal("1299.00"))
                    .dateDebut(java.time.LocalDate.now().plusDays(35)).dateFin(java.time.LocalDate.now().plusDays(45))
                    .nbJours(10).nbMinParticipants(2).nbMaxParticipants(20)
                    .categorie("Exotique").active(true).saison(org.example.back.entities.Saison.MOYENNE).build();

                Sejour s5 = Sejour.builder()
                    .titre("Tokyo & Kyoto - 12 jours")
                    .description("Temples millénaires, technologie futuriste, mont Fuji et gastronomie étoilée.")
                    .destination("Tokyo")
                    .prixBase(new BigDecimal("2499.00"))
                    .dateDebut(java.time.LocalDate.now().plusDays(55)).dateFin(java.time.LocalDate.now().plusDays(67))
                    .nbJours(12).nbMinParticipants(2).nbMaxParticipants(15)
                    .categorie("Culture").active(true).saison(org.example.back.entities.Saison.HAUTE).build();

                Sejour s6 = Sejour.builder()
                    .titre("Thaïlande : Bangkok & Phuket - 9 jours")
                    .description("Temples dorés, marchés flottants, plages de Phuket. Le meilleur de la Thaïlande.")
                    .destination("Bangkok")
                    .prixBase(new BigDecimal("1099.00"))
                    .dateDebut(java.time.LocalDate.now().plusDays(40)).dateFin(java.time.LocalDate.now().plusDays(49))
                    .nbJours(9).nbMinParticipants(2).nbMaxParticipants(20)
                    .categorie("Détente").active(true).saison(org.example.back.entities.Saison.BASSE).build();

                Sejour s7 = Sejour.builder()
                    .titre("Vietnam Authentique - 12 jours")
                    .description("Hanoï, baie d'Halong, Hoi An, Saïgon. Un voyage du Nord au Sud inoubliable.")
                    .destination("Vietnam")
                    .prixBase(new BigDecimal("1399.00"))
                    .dateDebut(java.time.LocalDate.now().plusDays(65)).dateFin(java.time.LocalDate.now().plusDays(77))
                    .nbJours(12).nbMinParticipants(2).nbMaxParticipants(18)
                    .categorie("Circuit").active(true).saison(org.example.back.entities.Saison.MOYENNE).build();

                // ─── EUROPE ───
                Sejour s8 = Sejour.builder()
                    .titre("Istanbul & Cappadoce - 8 jours")
                    .description("Sainte-Sophie, Grand Bazar, montgolfières en Cappadoce. Vol inclus depuis Marrakech.")
                    .destination("Istanbul")
                    .prixBase(new BigDecimal("899.00"))
                    .dateDebut(java.time.LocalDate.now().plusDays(30)).dateFin(java.time.LocalDate.now().plusDays(38))
                    .nbJours(8).nbMinParticipants(2).nbMaxParticipants(25)
                    .categorie("Circuit").active(true).saison(org.example.back.entities.Saison.HAUTE).build();

                Sejour s9 = Sejour.builder()
                    .titre("Paris & Versailles - 4 jours")
                    .description("Tour Eiffel, Louvre, croisière sur la Seine et Château de Versailles.")
                    .destination("Paris")
                    .prixBase(new BigDecimal("699.00"))
                    .dateDebut(java.time.LocalDate.now().plusDays(20)).dateFin(java.time.LocalDate.now().plusDays(24))
                    .nbJours(4).nbMinParticipants(1).nbMaxParticipants(30)
                    .categorie("City Break").active(true).saison(org.example.back.entities.Saison.BASSE).build();

                Sejour s10 = Sejour.builder()
                    .titre("Rome & Côte Amalfitaine - 7 jours")
                    .description("Colisée, Vatican, Pompéi et la magie de la côte amalfitaine.")
                    .destination("Rome")
                    .prixBase(new BigDecimal("999.00"))
                    .dateDebut(java.time.LocalDate.now().plusDays(40)).dateFin(java.time.LocalDate.now().plusDays(47))
                    .nbJours(7).nbMinParticipants(2).nbMaxParticipants(22)
                    .categorie("Culture").active(true).saison(org.example.back.entities.Saison.HAUTE).build();

                Sejour s11 = Sejour.builder()
                    .titre("Barcelone & Costa Brava - 5 jours")
                    .description("Sagrada Familia, Ramblas, tapas et criques secrètes de la Costa Brava.")
                    .destination("Barcelone")
                    .prixBase(new BigDecimal("599.00"))
                    .dateDebut(java.time.LocalDate.now().plusDays(25)).dateFin(java.time.LocalDate.now().plusDays(30))
                    .nbJours(5).nbMinParticipants(1).nbMaxParticipants(25)
                    .categorie("City Break").active(true).saison(org.example.back.entities.Saison.MOYENNE).build();

                Sejour s12 = Sejour.builder()
                    .titre("Londres Royale - 4 jours")
                    .description("Buckingham, Tower Bridge, British Museum et shopping à Oxford Street.")
                    .destination("Londres")
                    .prixBase(new BigDecimal("749.00"))
                    .dateDebut(java.time.LocalDate.now().plusDays(30)).dateFin(java.time.LocalDate.now().plusDays(34))
                    .nbJours(4).nbMinParticipants(1).nbMaxParticipants(28)
                    .categorie("City Break").active(true).saison(org.example.back.entities.Saison.BASSE).build();

                // ─── AMÉRIQUE ───
                Sejour s13 = Sejour.builder()
                    .titre("New York City - 6 jours")
                    .description("Times Square, Central Park, Statue de la Liberté et Broadway. La ville qui ne dort jamais.")
                    .destination("New York")
                    .prixBase(new BigDecimal("1699.00"))
                    .dateDebut(java.time.LocalDate.now().plusDays(50)).dateFin(java.time.LocalDate.now().plusDays(56))
                    .nbJours(6).nbMinParticipants(1).nbMaxParticipants(20)
                    .categorie("City Break").active(true).saison(org.example.back.entities.Saison.HAUTE).build();

                Sejour s14 = Sejour.builder()
                    .titre("Brésil : Rio & Amazonie - 10 jours")
                    .description("Christ Rédempteur, Copacabana, forêt amazonienne. Aventure au cœur du Brésil.")
                    .destination("Rio de Janeiro")
                    .prixBase(new BigDecimal("2299.00"))
                    .dateDebut(java.time.LocalDate.now().plusDays(70)).dateFin(java.time.LocalDate.now().plusDays(80))
                    .nbJours(10).nbMinParticipants(2).nbMaxParticipants(16)
                    .categorie("Aventure").active(true).saison(org.example.back.entities.Saison.MOYENNE).build();

                Sejour s15 = Sejour.builder()
                    .titre("Mexique : Cancún & Riviera Maya - 8 jours")
                    .description("Plages caribéennes, pyramides mayas de Chichén Itzá et cénotes sacrées.")
                    .destination("Cancún")
                    .prixBase(new BigDecimal("1599.00"))
                    .dateDebut(java.time.LocalDate.now().plusDays(55)).dateFin(java.time.LocalDate.now().plusDays(63))
                    .nbJours(8).nbMinParticipants(2).nbMaxParticipants(20)
                    .categorie("Détente").active(true).saison(org.example.back.entities.Saison.HAUTE).build();

                // ─── MOYEN-ORIENT ───
                Sejour s16 = Sejour.builder()
                    .titre("Dubaï Extravagance - 5 jours")
                    .description("Burj Khalifa, désert safari, Dubai Mall et Marina. Hôtel 5★ inclus.")
                    .destination("Dubaï")
                    .prixBase(new BigDecimal("1099.00"))
                    .dateDebut(java.time.LocalDate.now().plusDays(35)).dateFin(java.time.LocalDate.now().plusDays(40))
                    .nbJours(5).nbMinParticipants(2).nbMaxParticipants(20)
                    .categorie("Luxe").active(true).saison(org.example.back.entities.Saison.HAUTE).build();

                sejourRepository.save(s1); sejourRepository.save(s2); sejourRepository.save(s3);
                sejourRepository.save(s4); sejourRepository.save(s5); sejourRepository.save(s6);
                sejourRepository.save(s7); sejourRepository.save(s8); sejourRepository.save(s9);
                sejourRepository.save(s10); sejourRepository.save(s11); sejourRepository.save(s12);
                sejourRepository.save(s13); sejourRepository.save(s14); sejourRepository.save(s15);
                sejourRepository.save(s16);

                // Init placesDisponibles = nbMaxParticipants
                for (Sejour s : new Sejour[]{s1,s2,s3,s4,s5,s6,s7,s8,s9,s10,s11,s12,s13,s14,s15,s16}) {
                    s.setPlacesDisponibles(s.getNbMaxParticipants());
                }
                sejourRepository.saveAll(java.util.Arrays.asList(s1,s2,s3,s4,s5,s6,s7,s8,s9,s10,s11,s12,s13,s14,s15,s16));
            }
        };
    }
}
