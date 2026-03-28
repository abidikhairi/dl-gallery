package com.dlgallery.controller;

import com.dlgallery.dto.SummaryRequest;
import com.dlgallery.dto.SummaryResponse;
import com.dlgallery.service.SummaryService;
import jakarta.validation.Valid;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1/admin/summaries")
public class AdminSummaryController {

    private final SummaryService summaryService;

    public AdminSummaryController(SummaryService summaryService) {
        this.summaryService = summaryService;
    }

    @GetMapping
    public ResponseEntity<Page<SummaryResponse>> list(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {
        return ResponseEntity.ok(summaryService.findAll(
            PageRequest.of(page, size, Sort.by(Sort.Direction.DESC, "createdAt"))));
    }

    @GetMapping("/{id}")
    public ResponseEntity<SummaryResponse> get(@PathVariable Long id) {
        return ResponseEntity.ok(summaryService.findById(id));
    }

    @PostMapping
    public ResponseEntity<SummaryResponse> create(@Valid @RequestBody SummaryRequest request) {
        return ResponseEntity.ok(summaryService.create(request));
    }

    @PutMapping("/{id}")
    public ResponseEntity<SummaryResponse> update(@PathVariable Long id, @Valid @RequestBody SummaryRequest request) {
        return ResponseEntity.ok(summaryService.update(id, request));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        summaryService.delete(id);
        return ResponseEntity.ok().build();
    }
}
