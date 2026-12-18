document.addEventListener("DOMContentLoaded", () => {
  const activitiesList = document.getElementById("activities-list");
  const activitySelect = document.getElementById("activity");
  const signupForm = document.getElementById("signup-form");
  const messageDiv = document.getElementById("message");

  // Function to fetch activities from API
  async function fetchActivities() {
    try {
      const response = await fetch("/activities");
      const activities = await response.json();

      // Clear loading message
      activitiesList.innerHTML = "";
      while (activitySelect.options.length > 1) {
        activitySelect.remove(1);
      }

      // Populate activities list
      Object.entries(activities).forEach(([name, details]) => {
        const activityCard = document.createElement("div");
        activityCard.className = "activity-card";

        const spotsLeft = details.max_participants - details.participants.length;

        const title = document.createElement("h4");
        title.textContent = name;

        const description = document.createElement("p");
        description.textContent = details.description;

        const schedule = document.createElement("p");
        const scheduleLabel = document.createElement("strong");
        scheduleLabel.textContent = "Schedule:";
        schedule.append(scheduleLabel, ` ${details.schedule}`);

        const availability = document.createElement("p");
        const availabilityLabel = document.createElement("strong");
        availabilityLabel.textContent = "Availability:";
        const availabilityCount = document.createElement("span");
        availabilityCount.textContent = ` ${spotsLeft} spots left`;
        availability.append(availabilityLabel, availabilityCount);

        const participantsSection = document.createElement("div");
        participantsSection.className = "participants";

        const participantsHeading = document.createElement("h5");
        participantsHeading.textContent = "Participants";

        const participantsList = document.createElement("ul");
        participantsList.className = "participants-list";

        const participantsEmpty = document.createElement("p");
        participantsEmpty.className = "participants-empty";
        participantsEmpty.textContent = "No participants yet";
        participantsEmpty.hidden = details.participants.length > 0;

        details.participants.forEach((participant) => {
          const participantItem = document.createElement("li");
          participantItem.className = "participant-item";

          const participantEmail = document.createElement("span");
          participantEmail.className = "participant-email";
          participantEmail.textContent = participant;

          const deleteButton = document.createElement("button");
          deleteButton.type = "button";
          deleteButton.className = "participant-delete-button";
          deleteButton.setAttribute("aria-label", `Unregister ${participant}`);
          deleteButton.title = `Unregister ${participant}`;

          const deleteIcon = document.createElementNS("http://www.w3.org/2000/svg", "svg");
          deleteIcon.setAttribute("viewBox", "0 0 24 24");
          deleteIcon.setAttribute("width", "18");
          deleteIcon.setAttribute("height", "18");
          deleteIcon.setAttribute("aria-hidden", "true");
          deleteIcon.setAttribute("fill", "none");
          deleteIcon.setAttribute("stroke", "currentColor");
          deleteIcon.setAttribute("stroke-width", "2");
          deleteIcon.setAttribute("stroke-linecap", "round");
          deleteIcon.setAttribute("stroke-linejoin", "round");

          const deleteIconPath = document.createElementNS("http://www.w3.org/2000/svg", "path");
          deleteIconPath.setAttribute("d", "M4 7h16M10 11v6m4-6v6M5 7l1 14h12l1-14M9 7V4h6v3");
          deleteIcon.appendChild(deleteIconPath);
          deleteButton.appendChild(deleteIcon);

          deleteButton.addEventListener("click", async () => {
            deleteButton.disabled = true;
            try {
              const response = await fetch(
                `/activities/${encodeURIComponent(name)}/signup?email=${encodeURIComponent(participant)}`,
                { method: "DELETE" }
              );
              const result = await response.json();

              if (!response.ok) {
                throw new Error(result.detail || "An error occurred");
              }

              const participantIndex = details.participants.indexOf(participant);
              if (participantIndex !== -1) {
                details.participants.splice(participantIndex, 1);
              }
              participantItem.remove();
              participantsEmpty.hidden = details.participants.length > 0;
              availabilityCount.textContent =
                ` ${details.max_participants - details.participants.length} spots left`;

              messageDiv.textContent = result.message;
              messageDiv.className = "success";
              messageDiv.classList.remove("hidden");
            } catch (error) {
              messageDiv.textContent = error.message || "Failed to unregister. Please try again.";
              messageDiv.className = "error";
              messageDiv.classList.remove("hidden");
              deleteButton.disabled = false;
              console.error("Error unregistering participant:", error);
            }
          });

          participantItem.append(participantEmail, deleteButton);
          participantsList.appendChild(participantItem);
        });

        participantsSection.append(participantsHeading, participantsList, participantsEmpty);
        activityCard.append(
          title,
          description,
          schedule,
          availability,
          participantsSection
        );

        activitiesList.appendChild(activityCard);

        // Add option to select dropdown
        const option = document.createElement("option");
        option.value = name;
        option.textContent = name;
        activitySelect.appendChild(option);
      });
    } catch (error) {
      activitiesList.innerHTML = "<p>Failed to load activities. Please try again later.</p>";
      console.error("Error fetching activities:", error);
    }
  }

  // Handle form submission
  signupForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    const email = document.getElementById("email").value;
    const activity = document.getElementById("activity").value;

    try {
      const response = await fetch(
        `/activities/${encodeURIComponent(activity)}/signup?email=${encodeURIComponent(email)}`,
        {
          method: "POST",
        }
      );

      const result = await response.json();

      if (response.ok) {
        messageDiv.textContent = result.message;
        messageDiv.className = "success";
        signupForm.reset();
        await fetchActivities();
      } else {
        messageDiv.textContent = result.detail || "An error occurred";
        messageDiv.className = "error";
      }

      messageDiv.classList.remove("hidden");

      // Hide message after 5 seconds
      setTimeout(() => {
        messageDiv.classList.add("hidden");
      }, 5000);
    } catch (error) {
      messageDiv.textContent = "Failed to sign up. Please try again.";
      messageDiv.className = "error";
      messageDiv.classList.remove("hidden");
      console.error("Error signing up:", error);
    }
  });

  // Initialize app
  fetchActivities();
});
