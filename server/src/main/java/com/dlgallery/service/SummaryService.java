package com.dlgallery.service;

import com.dlgallery.dto.SummaryRequest;
import com.dlgallery.dto.SummaryResponse;
import com.dlgallery.exception.ResourceNotFoundException;
import com.dlgallery.model.Summary;
import com.dlgallery.repository.SummaryRepository;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class SummaryService {

    private final SummaryRepository summaryRepository;
    private final ObjectMapper objectMapper;

    public SummaryService(SummaryRepository summaryRepository, ObjectMapper objectMapper) {
        this.summaryRepository = summaryRepository;
        this.objectMapper = objectMapper;
    }

    public Page<SummaryResponse> findAll(Pageable pageable) {
        return summaryRepository.findAll(pageable).map(SummaryResponse::from);
    }

    public SummaryResponse findById(Long id) {
        return SummaryResponse.from(summaryRepository.findById(id)
            .orElseThrow(() -> new ResourceNotFoundException("Summary not found")));
    }

    public SummaryResponse findBySlug(String slug) {
        return SummaryResponse.from(summaryRepository.findBySlug(slug)
            .orElseThrow(() -> new ResourceNotFoundException("Summary not found")));
    }

    public Page<SummaryResponse> search(String q, Pageable pageable) {
        return summaryRepository.search(q, pageable).map(SummaryResponse::from);
    }

    @Transactional
    public SummaryResponse create(SummaryRequest request) {
        Summary summary = new Summary();
        mapRequestToEntity(request, summary);
        return SummaryResponse.from(summaryRepository.save(summary));
    }

    @Transactional
    public SummaryResponse update(Long id, SummaryRequest request) {
        Summary summary = summaryRepository.findById(id)
            .orElseThrow(() -> new ResourceNotFoundException("Summary not found"));
        mapRequestToEntity(request, summary);
        return SummaryResponse.from(summaryRepository.save(summary));
    }

    @Transactional
    public void delete(Long id) {
        if (!summaryRepository.existsById(id)) {
            throw new ResourceNotFoundException("Summary not found");
        }
        summaryRepository.deleteById(id);
    }

    private void mapRequestToEntity(SummaryRequest request, Summary summary) {
        summary.setTitle(request.title());
        summary.setShortTitle(request.shortTitle());
        summary.setSlug(request.slug());
        summary.setAuthors(request.authors());
        summary.setVenue(request.venue());
        summary.setYear(request.year());
        summary.setTopic(request.topic());
        summary.setTldr(request.tldr());
        summary.setTags(request.tags() != null ? request.tags() : java.util.List.of());
        try {
            summary.setSectionsJson(objectMapper.writeValueAsString(request.sections()));
        } catch (Exception e) {
            summary.setSectionsJson("[]");
        }
    }
}
