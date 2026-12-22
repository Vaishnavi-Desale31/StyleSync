package com.project.stylesync_ai.service;

import com.project.stylesync_ai.repository.OrderRepository;
import org.junit.jupiter.api.Test;

import java.util.List;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

class ChatContextServiceTest {

    private final OrderRepository repository = mock(OrderRepository.class);
    private final ChatContextService service = new ChatContextService(repository);

    @Test
    void looksUpOnlyTheLoggedInUsersOrders() {
        when(repository.findAllByUser_Email("a@example.com")).thenReturn(List.of());

        assertEquals("This customer has no orders.",
                service.orderSummary("a@example.com"));
        verify(repository).findAllByUser_Email("a@example.com");
    }
}
