import { storage } from "./storage";

async function seed() {
  const existingEvents = await storage.getEvents();
  if (existingEvents.length > 0) {
    console.log("Database already seeded");
    return;
  }

  const now = new Date();
  
  // Add some sample events
  await storage.createEvent({
    title: "Elvish Festival of Starlight",
    description: "A celebration of the first stars.",
    startDate: new Date(now.getFullYear(), 5, 20), // June 20th
    isAllDay: true
  });

  await storage.createEvent({
    title: "Council of Elrond",
    description: "Discussing the fate of the ring.",
    startDate: new Date(now.getFullYear(), 9, 25), // Oct 25th
    isAllDay: false
  });

  await storage.createEvent({
    title: "Solstice Feast",
    description: "Gathering for the winter solstice.",
    startDate: new Date(now.getFullYear(), 11, 21), // Dec 21st
    isAllDay: true
  });

  console.log("Seeding complete");
}

seed().catch(console.error);
