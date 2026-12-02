
document.addEventListener('DOMContentLoaded', () => {
    const form = document.getElementById('working-days-form');
    const startDateInput = document.getElementById('start-date');
    const endDateInput = document.getElementById('end-date');
    const holidaysInput = document.getElementById('holidays');
    const result = document.getElementById('working-days-result');
    const currentYear = document.getElementById('current-year');

    currentYear.textContent = new Date().getFullYear();

    // Format a date as YYYY-MM-DD using local date values.
    function formatDate(date) {
        const year = date.getFullYear();
        const month = String(date.getMonth() + 1).padStart(2, '0');
        const day = String(date.getDate()).padStart(2, '0');

        return `${year}-${month}-${day}`;
    }

    // Parse a date without introducing timezone shifts.
    function parseDate(value) {
        if (!value) return null;

        const [year, month, day] = value.split('-').map(Number);
        const date = new Date(year, month - 1, day);

        if (
            date.getFullYear() !== year ||
            date.getMonth() !== month - 1 ||
            date.getDate() !== day
        ) {
            return null;
        }

        return date;
    }

    // Convert a local date to a UTC day number.
    function getDayNumber(date) {
        return Date.UTC(
            date.getFullYear(),
            date.getMonth(),
            date.getDate()
        ) / 86400000;
    }

    function calculateWorkingDays(startDate, endDate, holidays) {
        let workingDays = 0;
        let weekendDays = 0;
        let holidayDays = 0;

        const totalDays = getDayNumber(endDate) - getDayNumber(startDate) + 1;

        for (let i = 0; i < totalDays; i++) {
            const currentDate = new Date(startDate);
            currentDate.setDate(currentDate.getDate() + i);

            const dayOfWeek = currentDate.getDay();
            const dateString = formatDate(currentDate);

            const isWeekend = dayOfWeek === 0 || dayOfWeek === 6;

            if (isWeekend) {
                weekendDays++;
            } else if (holidays.has(dateString)) {
                holidayDays++;
            } else {
                workingDays++;
            }
        }

        return {
            totalDays,
            workingDays,
            weekendDays,
            holidayDays
        };
    }

    function calculate() {
        const startDate = parseDate(startDateInput.value);
        const endDate = parseDate(endDateInput.value);

        if (!startDate || !endDate) {
            result.textContent = 'Please enter valid start and end dates.';
            return;
        }

        if (startDate > endDate) {
            result.textContent = 'The end date must be on or after the start date.';
            return;
        }

        // Read and validate optional holiday dates.
        const holidayLines = holidaysInput.value
            .split(/\r?\n/)
            .map(line => line.trim())
            .filter(Boolean);

        const holidays = new Set();

        for (const holiday of holidayLines) {
            if (!parseDate(holiday)) {
                result.textContent =
                    `Invalid holiday date: ${holiday}. Please use YYYY-MM-DD format.`;
                return;
            }

            holidays.add(holiday);
        }

        const calculation = calculateWorkingDays(
            startDate,
            endDate,
            holidays
        );

        result.textContent =
            `Total calendar days: ${calculation.totalDays}\n` +
            `Working days: ${calculation.workingDays}\n` +
            `Weekend days: ${calculation.weekendDays}\n` +
            `Public holidays excluded: ${calculation.holidayDays}`;
    }

    // Set sensible default dates.
    const today = new Date();
    const nextMonth = new Date(today);
    nextMonth.setMonth(nextMonth.getMonth() + 1);

    startDateInput.value = formatDate(today);
    endDateInput.value = formatDate(nextMonth);

    // Calculate when the form is submitted.
    form.addEventListener('submit', event => {
        event.preventDefault();
        calculate();
    });

    // Recalculate automatically when inputs change.
    startDateInput.addEventListener('change', calculate);
    endDateInput.addEventListener('change', calculate);
    holidaysInput.addEventListener('input', calculate);

    calculate();
});
