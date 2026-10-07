package com.kumpri.store.repository;

import java.util.Collection;
import java.util.List;
import java.util.UUID;

import com.kumpri.store.domain.StoreItem;
import com.kumpri.store.domain.StoreItemCategory;

import org.springframework.data.jpa.repository.JpaRepository;

public interface StoreItemRepository extends JpaRepository<StoreItem, UUID> {

    List<StoreItem> findByAvailableTrueOrderBySortOrderAsc();

    List<StoreItem> findByAvailableTrueAndCategoryOrderBySortOrderAsc(StoreItemCategory category);

    List<StoreItem> findByCodeIn(Collection<String> codes);

    List<StoreItem> findByCategoryOrderBySortOrderAsc(StoreItemCategory category);
}
