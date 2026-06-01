package com.tcg.dto;

import jakarta.validation.constraints.NotBlank;
import lombok.Data;
import java.time.LocalDateTime;

public class DeckDto {

    @Data
    public static class CreateRequest {
        @NotBlank
        private String name;
        private String description;
    }

    @Data
    public static class Response {
        private Long id;
        private String name;
        private String description;
        private Long ownerId;
        private String ownerName;
        private String deckHash;
        private LocalDateTime createdAt;

        public Response(Long id, String name, String description, Long ownerId,
                        String ownerName, String deckHash, LocalDateTime createdAt) {
            this.id = id;
            this.name = name;
            this.description = description;
            this.ownerId = ownerId;
            this.ownerName = ownerName;
            this.deckHash = deckHash;
            this.createdAt = createdAt;
        }
    }
}
