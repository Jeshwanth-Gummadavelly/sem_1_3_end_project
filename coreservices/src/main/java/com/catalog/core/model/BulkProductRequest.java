package com.catalog.core.model;

import java.util.List;

public record BulkProductRequest(List<Long> ids) {
}

