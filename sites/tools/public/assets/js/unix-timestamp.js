
document.addEventListener('DOMContentLoaded', () => {
    const timestampForm = document.getElementById('timestamp-to-date-form');
    const timestampInput = document.getElementById('unix-timestamp');
    const timestampResult = document.getElementById('timestamp-result');

    const dateForm = document.getElementById('date-to-timestamp-form');
    const dateInput = document.getElementById('date-input');
    const timeInput = document.getElementById('time-input');
    const dateResult = document.getElementById('date-result');

    document.getElementById('current-year').textContent =
        new Date().getFullYear();

    const formatter = new Intl.DateTimeFormat(undefined, {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
        hourCycle: 'h23'
    });

    const utcFormatter = new Intl.DateTimeFormat('en-GB', {
        timeZone: 'UTC',
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
        hourCycle: 'h23'
    });

    function formatDateTime(date, dateFormatter) {
        return dateFormatter.format(date);
    }

    // Detect whether the timestamp is in seconds or milliseconds.
    function convertTimestamp() {
        const value = timestampInput.value.trim();

        if (!value) {
            timestampResult.textContent = 'Please enter a Unix timestamp.';
            return;
        }

        const timestamp = Number(value);

        if (!Number.isSafeInteger(timestamp)) {
            timestampResult.textContent =
                'Please enter a valid whole-number timestamp.';
            return;
        }

        // 10-digit timestamps are generally seconds.
        // 13-digit timestamps are generally milliseconds.
        // The threshold also supports negative timestamps.
        const isMilliseconds = Math.abs(timestamp) >= 100000000000;

        const milliseconds = isMilliseconds
            ? timestamp
            : timestamp * 1000;

        const date = new Date(milliseconds);

        if (Number.isNaN(date.getTime())) {
            timestampResult.textContent = 'This timestamp is outside the supported date range.';
            return;
        }

        const localDate = formatDateTime(date, formatter);
        const utcDate = formatDateTime(date, utcFormatter);

        timestampResult.textContent =
            `Detected format: ${isMilliseconds ? 'Milliseconds' : 'Seconds'}\n` +
            `Local date and time: ${localDate}\n` +
            `UTC date and time: ${utcDate}\n` +
            `Unix timestamp (seconds): ${Math.floor(milliseconds / 1000)}\n` +
            `Unix timestamp (milliseconds): ${milliseconds}`;
    }

    // Convert a local date and time into Unix seconds and milliseconds.
    function convertDateToTimestamp() {
        if (!dateInput.value || !timeInput.value) {
            dateResult.textContent = 'Please enter both a date and a time.';
            return;
        }

        const [year, month, day] = dateInput.value.split('-').map(Number);
        const [hours, minutes] = timeInput.value.split(':').map(Number);

        const date = new Date(year, month - 1, day, hours, minutes, 0, 0);

        // Validate the date and time fields.
        if (
            date.getFullYear() !== year ||
            date.getMonth() !== month - 1 ||
            date.getDate() !== day ||
            date.getHours() !== hours ||
            date.getMinutes() !== minutes
        ) {
            dateResult.textContent = 'Please enter a valid local date and time.';
            return;
        }

        const milliseconds = date.getTime();
        const seconds = Math.floor(milliseconds / 1000);

        dateResult.textContent =
            `Unix timestamp (seconds): ${seconds}\n` +
            `Unix timestamp (milliseconds): ${milliseconds}\n` +
            `Local date and time: ${formatDateTime(date, formatter)}\n` +
            `UTC date and time: ${formatDateTime(date, utcFormatter)}`;
    }

    // Set default date and time to the current local time.
    function setCurrentDateTime() {
        const now = new Date();

        const year = now.getFullYear();
        const month = String(now.getMonth() + 1).padStart(2, '0');
        const day = String(now.getDate()).padStart(2, '0');
        const hours = String(now.getHours()).padStart(2, '0');
        const minutes = String(now.getMinutes()).padStart(2, '0');

        dateInput.value = `${year}-${month}-${day}`;
        timeInput.value = `${hours}:${minutes}`;
    }

    timestampForm.addEventListener('submit', event => {
        event.preventDefault();
        convertTimestamp();
    });

    dateForm.addEventListener('submit', event => {
        event.preventDefault();
        convertDateToTimestamp();
    });

    setCurrentDateTime();
});
