const dayPicker = document.querySelector(".days");
const dayButtons = [...dayPicker.querySelectorAll("button[data-day]")];
const schedules = [...document.querySelectorAll(".schedule")];

function showDay(day) {
  for (const button of dayButtons) {
    button.setAttribute("aria-pressed", String(button.dataset.day === day));
  }
  for (const schedule of schedules) {
    schedule.hidden = schedule.id !== day;
  }
}

for (const button of dayButtons) {
  button.addEventListener("click", () => showDay(button.dataset.day));
}
showDay(dayButtons[0].dataset.day);
dayPicker.hidden = false;
