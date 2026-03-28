package com.dlgallery.dto;

import jakarta.validation.constraints.NotBlank;

public record TagRequest(@NotBlank String name, String color) {}
