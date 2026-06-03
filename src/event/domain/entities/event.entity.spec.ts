import { Event, EventCreated } from './event.entity';
import { EventStatusEnum } from '../value-objects/event-status.value-object';
import { EventPublished } from '../events/event-published.domain-event';
import { EventCancelled } from '../events/event-cancelled.domain-event';
import { TicketCategoryCreated } from '../events/ticket-category-created.domain-event';
import { TicketCategoryDisabled } from '../events/ticket-category-disabled.domain-event';

describe('Event Aggregate Root', () => {
  const validName = 'Tech Conference 2026';
  const validDescription = 'A great tech conference';
  const validStartDate = new Date(Date.now() + 86400000); // Tomorrow
  const validEndDate = new Date(Date.now() + 172800000); // Day after tomorrow
  const validLocation = 'Convention Center';
  const validCapacity = 1000;

  it('should successfully create a new Event and emit EventCreated', () => {
    const event = Event.create(
      validName,
      validDescription,
      validStartDate,
      validEndDate,
      validLocation,
      validCapacity
    );

    expect(event.id).toBeDefined();
    expect(event.capacity).toBe(validCapacity);
    expect(event.status.value).toBe(EventStatusEnum.DRAFT);
    expect(event.schedule.startDate).toEqual(validStartDate);

    const domainEvents = event.domainEvents;
    expect(domainEvents.length).toBe(1);
    expect(domainEvents[0]).toBeInstanceOf(EventCreated);
    expect((domainEvents[0] as EventCreated).eventId).toBe(event.id);
  });

  it('should successfully add a ticket category if within capacity and emit TicketCategoryCreated', () => {
    const event = Event.create(
      validName,
      validDescription,
      validStartDate,
      validEndDate,
      validLocation,
      validCapacity
    );
    event.clearDomainEvents(); // Clear initial creation events

    event.addTicketCategory(
      'VIP',
      150,
      'USD',
      100, // Quota fits within 1000 capacity
      new Date(),
      validStartDate
    );

    expect(event.ticketCategories.length).toBe(1);
    expect(event.ticketCategories[0].name).toBe('VIP');
    
    const domainEvents = event.domainEvents;
    expect(domainEvents.length).toBe(1);
    expect(domainEvents[0]).toBeInstanceOf(TicketCategoryCreated);
  });

  it('should throw an error when adding a ticket category exceeds maximum capacity', () => {
    const event = Event.create(
      validName,
      validDescription,
      validStartDate,
      validEndDate,
      validLocation,
      100 // Small capacity
    );

    expect(() => {
      event.addTicketCategory('VIP', 150, 'USD', 150, new Date(), validStartDate);
    }).toThrow('The total quota of all ticket categories must not exceed the maximum event capacity.');
  });

  it('should successfully publish an event if it has an active ticket category', () => {
    const event = Event.create(
      validName,
      validDescription,
      validStartDate,
      validEndDate,
      validLocation,
      validCapacity
    );

    event.addTicketCategory('VIP', 150, 'USD', 100, new Date(), validStartDate);
    event.clearDomainEvents();

    event.publish();

    expect(event.status.value).toBe(EventStatusEnum.PUBLISHED);
    expect(event.domainEvents.length).toBe(1);
    expect(event.domainEvents[0]).toBeInstanceOf(EventPublished);
  });

  it('should throw an error when trying to publish an event with no active ticket categories', () => {
    const event = Event.create(
      validName,
      validDescription,
      validStartDate,
      validEndDate,
      validLocation,
      validCapacity
    );

    expect(() => {
      event.publish();
    }).toThrow('Event tidak bisa dipublish karena tidak memiliki kategori tiket yang aktif.');
  });

  it('should successfully cancel an event, disable active categories, and emit EventCancelled', () => {
    const event = Event.create(
      validName,
      validDescription,
      validStartDate,
      validEndDate,
      validLocation,
      validCapacity
    );

    event.addTicketCategory('VIP', 150, 'USD', 100, new Date(), validStartDate);
    expect(event.ticketCategories[0].isActive).toBe(true);
    event.clearDomainEvents();

    event.cancel();

    expect(event.status.value).toBe(EventStatusEnum.CANCELLED);
    expect(event.ticketCategories[0].isActive).toBe(false); // Should be disabled
    
    const domainEvents = event.domainEvents;
    // 1 for CategoryDisabled, 1 for EventCancelled
    expect(domainEvents.length).toBe(2); 
    expect(domainEvents[0]).toBeInstanceOf(TicketCategoryDisabled);
    expect(domainEvents[1]).toBeInstanceOf(EventCancelled);
  });
});
