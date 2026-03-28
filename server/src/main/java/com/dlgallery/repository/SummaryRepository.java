package com.dlgallery.repository;

import com.dlgallery.model.Summary;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import java.util.Optional;

public interface SummaryRepository extends JpaRepository<Summary, Long> {
    Optional<Summary> findBySlug(String slug);
    boolean existsBySlug(String slug);

    @Query("SELECT s FROM Summary s WHERE LOWER(s.title) LIKE LOWER(CONCAT('%', :q, '%')) " +
           "OR LOWER(s.shortTitle) LIKE LOWER(CONCAT('%', :q, '%')) " +
           "OR LOWER(s.authors) LIKE LOWER(CONCAT('%', :q, '%'))")
    Page<Summary> search(String q, Pageable pageable);
}
