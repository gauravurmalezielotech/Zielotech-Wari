package com.saraplast.repository;

import com.saraplast.entity.Event;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface EventRepository extends JpaRepository<Event, Long> {
    List<Event> findAllByOrderByIdDesc();

    boolean existsByEventNameIgnoreCase(String eventName);
    boolean existsByEventNameIgnoreCaseAndIdNot(String eventName, Long id);

    boolean existsByEventCodeIgnoreCase(String eventCode);
    boolean existsByEventCodeIgnoreCaseAndIdNot(String eventCode, Long id);
}