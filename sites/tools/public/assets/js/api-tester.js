
(() => {
    'use strict';

    const STORAGE_KEY = 'online_tools_api_tester_requests_v1';
    const REQUEST_TIMEOUT = 30000;

    const $ = (selector, parent = document) => parent.querySelector(selector);

    const elements = {
        currentYear: $('#current-year'),

        addRequestBtn: $('#add-request-btn'),
        saveRequestsBtn: $('#save-requests-btn'),
        importRequestsBtn: $('#import-requests-btn'),
        exportRequestsBtn: $('#export-requests-btn'),
        importRequestsFile: $('#import-requests-file'),

        requestList: $('#request-list'),
        requestCount: $('#request-count'),

        requestName: $('#request-name'),
        requestMethod: $('#request-method'),
        requestUrl: $('#request-url'),
        sendRequestBtn: $('#send-request-btn'),

        paramsList: $('#params-list'),
        headersList: $('#headers-list'),
        addParamBtn: $('#add-param-btn'),
        addHeaderBtn: $('#add-header-btn'),

        authType: $('#auth-type'),
        authFields: $('#auth-fields'),

        bodyType: $('#body-type'),
        requestBody: $('#request-body'),
        bodyJsonPanel: $('#body-json-panel'),
        bodyFormPanel: $('#body-form-panel'),
        formFieldsList: $('#form-fields-list'),
        addFormFieldBtn: $('#add-form-field-btn'),

        copyResponseBtn: $('#copy-response-btn'),
        responseMeta: $('#response-meta'),
        responseBody: $('#response-body'),
        responseHeaders: $('#response-headers'),

        responseBodyTab: $('#response-body-tab'),
        responseHeadersTab: $('#response-headers-tab')
    };

    let requests = [];
    let activeRequestId = null;

    // File objects are kept in memory and are not saved to localStorage.
    const selectedFiles = new Map();

    let lastResponseText = '';
    let isSending = false;

    function createId() {
        if (crypto.randomUUID) {
            return crypto.randomUUID();
        }

        return `${Date.now()}-${Math.random().toString(16).slice(2)}`;
    }

    function createRequest() {
        return {
            id: createId(),
            name: 'New Request',
            method: 'GET',
            url: '',

            params: [],
            headers: [],

            auth: {
                type: 'none',
                token: '',
                username: '',
                password: '',
                key: '',
                value: '',
                addTo: 'header',
                headerName: 'X-API-Key'
            },

            bodyType: 'none',
            bodyText: '',
            formFields: []
        };
    }

    function createRow(kind) {
        return {
            id: createId(),
            key: '',
            value: '',
            enabled: true,
            ...(kind === 'form' ? {
                type: 'text'
            } : {})
        };
    }

    function getActiveRequest() {
        return requests.find(request => request.id === activeRequestId) || null;
    }

    function normalizeRequest(data) {
        const request = createRequest();

        if (!data || typeof data !== 'object') {
            return request;
        }

        request.id = typeof data.id === 'string' ? data.id : request.id;
        request.name = typeof data.name === 'string' ? data.name : request.name;
        request.method = ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'HEAD', 'OPTIONS'].includes(data.method)
            ? data.method
            : 'GET';

        request.url = typeof data.url === 'string' ? data.url : '';

        request.params = Array.isArray(data.params)
            ? data.params.map(row => ({
                id: typeof row.id === 'string' ? row.id : createId(),
                key: String(row.key ?? ''),
                value: String(row.value ?? ''),
                enabled: row.enabled !== false
            }))
            : [];

        request.headers = Array.isArray(data.headers)
            ? data.headers.map(row => ({
                id: typeof row.id === 'string' ? row.id : createId(),
                key: String(row.key ?? ''),
                value: String(row.value ?? ''),
                enabled: row.enabled !== false
            }))
            : [];

        const auth = data.auth && typeof data.auth === 'object' ? data.auth : {};

        request.auth = {
            type: ['none', 'bearer', 'basic', 'api-key'].includes(auth.type)
                ? auth.type
                : 'none',

            // Credentials are intentionally not restored from saved data.
            token: '',
            username: '',
            password: '',
            key: '',
            value: '',

            addTo: auth.addTo === 'query' ? 'query' : 'header',
            headerName: typeof auth.headerName === 'string'
                ? auth.headerName
                : 'X-API-Key'
        };

        request.bodyType = ['none', 'json', 'text', 'form', 'urlencoded'].includes(data.bodyType)
            ? data.bodyType
            : 'none';

        request.bodyText = typeof data.bodyText === 'string' ? data.bodyText : '';

        request.formFields = Array.isArray(data.formFields)
            ? data.formFields.map(row => ({
                id: typeof row.id === 'string' ? row.id : createId(),
                key: String(row.key ?? ''),
                value: String(row.value ?? ''),
                enabled: row.enabled !== false,
                type: row.type === 'file' ? 'file' : 'text'
            }))
            : [];

        return request;
    }

    function getSafeRequests() {
        return requests.map(request => ({
            ...request,
            auth: {
                type: request.auth.type,
                addTo: request.auth.addTo,
                headerName: request.auth.headerName
            }
        }));
    }

    function saveToStorage() {
        try {
            localStorage.setItem(STORAGE_KEY, JSON.stringify({
                version: 1,
                requests: getSafeRequests(),
                activeRequestId
            }));

            return true;
        } catch (error) {
            console.error('Could not save API Tester requests:', error);
            showMessage('Could not save requests. Browser storage may be full or unavailable.', 'error');
            return false;
        }
    }

    function loadFromStorage() {
        try {
            const stored = localStorage.getItem(STORAGE_KEY);

            if (!stored) {
                return false;
            }

            const parsed = JSON.parse(stored);
            const savedRequests = Array.isArray(parsed)
                ? parsed
                : parsed.requests;

            if (!Array.isArray(savedRequests)) {
                return false;
            }

            requests = savedRequests.map(normalizeRequest);

            activeRequestId = requests.some(request => request.id === parsed.activeRequestId)
                ? parsed.activeRequestId
                : requests[0]?.id || null;

            return requests.length > 0;
        } catch (error) {
            console.error('Could not load API Tester requests:', error);
            showMessage('Saved requests could not be loaded.', 'error');
            return false;
        }
    }

    function showMessage(message, type = 'info') {
        elements.responseMeta.replaceChildren();

        const messageElement = document.createElement('span');
        messageElement.className = `response-message response-message-${type}`;
        messageElement.textContent = message;

        elements.responseMeta.append(messageElement);
    }

    function setResponseMeta(status, duration, size) {
        elements.responseMeta.replaceChildren();

        const statusElement = document.createElement('span');
        statusElement.className = `response-status ${status >= 200 && status < 400
            ? 'status-success'
            : 'status-error'}`;
        statusElement.textContent = `${status}`;

        const durationElement = document.createElement('span');
        durationElement.textContent = `${duration.toFixed(0)} ms`;

        const sizeElement = document.createElement('span');
        sizeElement.textContent = formatBytes(size);

        elements.responseMeta.append(
            statusElement,
            durationElement,
            sizeElement
        );
    }

    function formatBytes(bytes) {
        if (bytes < 1024) {
            return `${bytes} B`;
        }

        if (bytes < 1024 * 1024) {
            return `${(bytes / 1024).toFixed(2)} KB`;
        }

        return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
    }

    function setResponseBody(text) {
        lastResponseText = text;
        elements.responseBody.textContent = text;
    }

    function resetResponse() {
        setResponseBody('Send a request to see the response here.');
        elements.responseHeaders.textContent = 'Response headers will appear here.';
        elements.responseMeta.replaceChildren();

        const placeholder = document.createElement('span');
        placeholder.textContent = 'No response yet';

        elements.responseMeta.append(placeholder);
    }

    function createButton(text, className, title) {
        const button = document.createElement('button');

        button.type = 'button';
        button.textContent = text;
        button.className = className;
        button.title = title || text;

        return button;
    }

    function renderRequestList() {
        elements.requestList.replaceChildren();

        elements.requestCount.textContent = String(requests.length);

        requests.forEach(request => {
            const item = document.createElement('div');

            item.className = 'api-request-item';

            if (request.id === activeRequestId) {
                item.classList.add('active');
            }

            const selectButton = createButton(
                '',
                'api-request-select',
                `Open ${request.name}`
            );

            const method = document.createElement('span');
            method.className = `request-method method-${request.method.toLowerCase()}`;
            method.textContent = request.method;

            const name = document.createElement('span');
            name.className = 'request-item-name';
            name.textContent = request.name || 'Untitled request';

            selectButton.append(method, name);

            selectButton.addEventListener('click', () => {
                selectRequest(request.id);
            });

            const deleteButton = createButton('×', 'api-request-delete', 'Delete request');

            deleteButton.addEventListener('click', event => {
                event.stopPropagation();

                if (!confirm(`Delete "${request.name}"?`)) {
                    return;
                }

                deleteRequest(request.id);
            });

            item.append(selectButton, deleteButton);
            elements.requestList.append(item);
        });
    }

    function selectRequest(id) {
        activeRequestId = id;

        const request = getActiveRequest();

        if (!request) {
            return;
        }

        renderRequestList();
        renderRequestEditor();
        saveToStorage();
        resetResponse();
    }

    function addRequest() {
        const request = createRequest();

        requests.push(request);
        activeRequestId = request.id;

        renderRequestList();
        renderRequestEditor();
        saveToStorage();
        resetResponse();

        elements.requestName.focus();
        elements.requestName.select();
    }

    function deleteRequest(id) {
        const index = requests.findIndex(request => request.id === id);

        if (index === -1) {
            return;
        }

        const request = requests[index];

        request.formFields.forEach(field => selectedFiles.delete(field.id));

        requests.splice(index, 1);

        if (activeRequestId === id) {
            const nextRequest = requests[Math.min(index, requests.length - 1)];

            activeRequestId = nextRequest?.id || null;
        }

        if (!requests.length) {
            const newRequest = createRequest();
            requests.push(newRequest);
            activeRequestId = newRequest.id;
        }

        renderRequestList();
        renderRequestEditor();
        saveToStorage();
        resetResponse();
    }

    function updateRequestName() {
        const request = getActiveRequest();

        if (!request) {
            return;
        }

        request.name = elements.requestName.value.trim() || 'Untitled request';

        renderRequestList();
        saveToStorage();
    }

    function addRowToRequest(kind) {
        const request = getActiveRequest();

        if (!request) {
            return;
        }

        if (kind === 'param') {
            request.params.push(createRow('param'));
        } else if (kind === 'header') {
            request.headers.push(createRow('header'));
        } else if (kind === 'form') {
            request.formFields.push(createRow('form'));
        }

        renderRequestEditor();
        saveToStorage();
    }

    function createEditableRow(row, kind) {
        const tr = document.createElement('tr');
        tr.dataset.rowId = row.id;
        tr.dataset.kind = kind;

        const enabledCell = document.createElement('td');
        const enabled = document.createElement('input');

        enabled.type = 'checkbox';
        enabled.checked = row.enabled;
        enabled.setAttribute('aria-label', 'Enable row');
        enabled.dataset.field = 'enabled';

        enabledCell.append(enabled);
        tr.append(enabledCell);

        const keyCell = document.createElement('td');
        const keyInput = document.createElement('input');

        keyInput.type = 'text';
        keyInput.placeholder = kind === 'header' ? 'Header name' : 'Key';
        keyInput.value = row.key;
        keyInput.dataset.field = 'key';
        keyInput.setAttribute('aria-label', 'Key');

        keyCell.append(keyInput);
        tr.append(keyCell);

        if (kind === 'form') {
            const typeCell = document.createElement('td');
            const typeSelect = document.createElement('select');

            [
                { value: 'text', label: 'Text' },
                { value: 'file', label: 'File' }
            ].forEach(optionData => {
                const option = document.createElement('option');
                option.value = optionData.value;
                option.textContent = optionData.label;
                typeSelect.append(option);
            });

            typeSelect.value = row.type;
            typeSelect.dataset.field = 'type';
            typeSelect.setAttribute('aria-label', 'Field type');

            typeCell.append(typeSelect);
            tr.append(typeCell);
        }

        const valueCell = document.createElement('td');

        if (kind === 'form' && row.type === 'file') {
            const fileInput = document.createElement('input');

            fileInput.type = 'file';
            fileInput.dataset.field = 'file';
            fileInput.setAttribute('aria-label', 'Choose file');

            const selectedFile = selectedFiles.get(row.id);

            if (selectedFile) {
                const fileName = document.createElement('small');
                fileName.textContent = selectedFile.name;
                valueCell.append(fileName);
            } else {
                const note = document.createElement('small');
                note.textContent = 'Choose a file';
                valueCell.append(note);
            }

            valueCell.append(fileInput);
        } else {
            const valueInput = document.createElement('input');

            valueInput.type = 'text';
            valueInput.placeholder = 'Value';
            valueInput.value = row.value;
            valueInput.dataset.field = 'value';
            valueInput.setAttribute('aria-label', 'Value');

            valueCell.append(valueInput);
        }

        tr.append(valueCell);

        const actionCell = document.createElement('td');
        const removeButton = createButton('×', 'table-remove-btn', 'Remove row');

        removeButton.dataset.action = 'remove';
        actionCell.append(removeButton);
        tr.append(actionCell);

        return tr;
    }

    function renderRows(container, rows, kind) {
        container.replaceChildren();

        rows.forEach(row => {
            container.append(createEditableRow(row, kind));
        });
    }

    function renderAuthFields() {
        const request = getActiveRequest();

        if (!request) {
            return;
        }

        elements.authFields.replaceChildren();

        const auth = request.auth;

        function addField(labelText, value, type, fieldName, placeholder) {
            const wrapper = document.createElement('label');
            wrapper.className = 'auth-field';

            const label = document.createElement('span');
            label.textContent = labelText;

            const input = document.createElement('input');
            input.type = type;
            input.value = value;
            input.placeholder = placeholder || '';
            input.dataset.authField = fieldName;

            wrapper.append(label, input);
            elements.authFields.append(wrapper);
        }

        if (auth.type === 'none') {
            const note = document.createElement('p');
            note.textContent = 'No authentication will be added to this request.';
            elements.authFields.append(note);
        }

        if (auth.type === 'bearer') {
            addField('Bearer Token', auth.token, 'password', 'token', 'Enter token');
        }

        if (auth.type === 'basic') {
            addField('Username', auth.username, 'text', 'username', 'Username');
            addField('Password', auth.password, 'password', 'password', 'Password');
        }

        if (auth.type === 'api-key') {
            addField('Key name', auth.headerName, 'text', 'headerName', 'X-API-Key');
            addField('Key value', auth.value, 'password', 'value', 'API key');

            const locationLabel = document.createElement('label');
            locationLabel.className = 'auth-field';

            const label = document.createElement('span');
            label.textContent = 'Add API key to';

            const select = document.createElement('select');
            select.dataset.authField = 'addTo';

            [
                { value: 'header', label: 'Request header' },
                { value: 'query', label: 'URL query parameter' }
            ].forEach(item => {
                const option = document.createElement('option');
                option.value = item.value;
                option.textContent = item.label;
                select.append(option);
            });

            select.value = auth.addTo;

            locationLabel.append(label, select);
            elements.authFields.append(locationLabel);
        }

        const note = document.createElement('p');
        note.className = 'auth-security-note';
        note.textContent = 'Credentials are kept in memory only. They are not saved or included in exports.';
        elements.authFields.append(note);
    }

    function renderBodyFields() {
        const request = getActiveRequest();

        if (!request) {
            return;
        }

        const type = request.bodyType;

        elements.bodyJsonPanel.hidden = !['json', 'text', 'urlencoded'].includes(type);
        elements.bodyFormPanel.hidden = type !== 'form';

        const label = $('label', elements.bodyJsonPanel);

        if (label) {
            label.textContent = type === 'json'
                ? 'JSON body'
                : type === 'urlencoded'
                    ? 'URL-encoded body'
                    : 'Text body';
        }

        elements.requestBody.placeholder = type === 'json'
            ? '{\n  "example": "value"\n}'
            : type === 'urlencoded'
                ? 'name=John&role=admin'
                : 'Enter request body';

        renderRows(elements.formFieldsList, request.formFields, 'form');
    }

    function renderRequestEditor() {
        const request = getActiveRequest();

        if (!request) {
            return;
        }

        elements.requestName.value = request.name;
        elements.requestMethod.value = request.method;
        elements.requestUrl.value = request.url;

        elements.requestBody.value = request.bodyText;
        elements.authType.value = request.auth.type;
        elements.bodyType.value = request.bodyType;

        renderRows(elements.paramsList, request.params, 'param');
        renderRows(elements.headersList, request.headers, 'header');

        renderAuthFields();
        renderBodyFields();

        updateBodyMethodState();
    }

    function updateBodyMethodState() {
        const method = elements.requestMethod.value;
        const cannotHaveBody = method === 'GET' || method === 'HEAD';

        elements.bodyType.disabled = cannotHaveBody;

        if (cannotHaveBody && elements.bodyType.value !== 'none') {
            elements.bodyType.value = 'none';

            const request = getActiveRequest();

            if (request) {
                request.bodyType = 'none';
            }

            renderBodyFields();
        }
    }

    function updateRequestFromEditor() {
        const request = getActiveRequest();

        if (!request) {
            return;
        }

        request.name = elements.requestName.value.trim() || 'Untitled request';
        request.method = elements.requestMethod.value;
        request.url = elements.requestUrl.value;

        request.bodyText = elements.requestBody.value;
        request.bodyType = elements.bodyType.value;

        renderRequestList();
        saveToStorage();
    }

    function updateRowFromEvent(event) {
        const target = event.target;
        const rowElement = target.closest('tr[data-row-id]');

        if (!rowElement) {
            return;
        }

        const request = getActiveRequest();

        if (!request) {
            return;
        }

        const kind = rowElement.dataset.kind;
        const rowId = rowElement.dataset.rowId;

        const collection = kind === 'param'
            ? request.params
            : kind === 'header'
                ? request.headers
                : request.formFields;

        const row = collection.find(item => item.id === rowId);

        if (!row) {
            return;
        }

        const field = target.dataset.field;

        if (!field) {
            return;
        }

        if (field === 'file') {
            const file = target.files?.[0];

            if (file) {
                selectedFiles.set(row.id, file);
            }

            renderRows(elements.formFieldsList, request.formFields, 'form');
            return;
        }

        if (field === 'enabled') {
            row.enabled = target.checked;
        } else {
            row[field] = target.value;
        }

        if (field === 'type') {
            if (row.type !== 'file') {
                selectedFiles.delete(row.id);
            }

            renderRows(elements.formFieldsList, request.formFields, 'form');
        }

        saveToStorage();
    }

    function removeRowFromEvent(event) {
        const button = event.target.closest('[data-action="remove"]');

        if (!button) {
            return;
        }

        const rowElement = button.closest('tr[data-row-id]');
        const request = getActiveRequest();

        if (!rowElement || !request) {
            return;
        }

        const kind = rowElement.dataset.kind;
        const rowId = rowElement.dataset.rowId;

        const collection = kind === 'param'
            ? request.params
            : kind === 'header'
                ? request.headers
                : request.formFields;

        const index = collection.findIndex(row => row.id === rowId);

        if (index !== -1) {
            collection.splice(index, 1);
        }

        selectedFiles.delete(rowId);

        renderRequestEditor();
        saveToStorage();
    }

    function updateAuthFromEvent(event) {
        const field = event.target.dataset.authField;

        if (!field) {
            return;
        }

        const request = getActiveRequest();

        if (!request) {
            return;
        }

        request.auth[field] = event.target.value;

        saveToStorage();
    }

    function addParamsToUrl(url, request) {
        request.params
            .filter(row => row.enabled && row.key.trim())
            .forEach(row => {
                url.searchParams.append(row.key, row.value);
            });

        if (request.auth.type === 'api-key' && request.auth.addTo === 'query') {
            if (!request.auth.headerName.trim()) {
                throw new Error('Enter an API key parameter name.');
            }

            if (!request.auth.value) {
                throw new Error('Enter an API key value.');
            }

            url.searchParams.set(request.auth.headerName, request.auth.value);
        }

        return url;
    }

    function encodeBasicAuth(username, password) {
        const bytes = new TextEncoder().encode(`${username}:${password}`);

        let binary = '';

        bytes.forEach(byte => {
            binary += String.fromCharCode(byte);
        });

        return btoa(binary);
    }

    function buildHeaders(request) {
        const headers = new Headers();

        request.headers
            .filter(row => row.enabled && row.key.trim())
            .forEach(row => {
                headers.append(row.key.trim(), row.value);
            });

        if (request.auth.type === 'bearer') {
            if (!request.auth.token.trim()) {
                throw new Error('Enter a Bearer token.');
            }

            headers.set('Authorization', `Bearer ${request.auth.token.trim()}`);
        }

        if (request.auth.type === 'basic') {
            if (!request.auth.username) {
                throw new Error('Enter a username for Basic authentication.');
            }

            headers.set(
                'Authorization',
                `Basic ${encodeBasicAuth(request.auth.username, request.auth.password)}`
            );
        }

        if (request.auth.type === 'api-key' && request.auth.addTo === 'header') {
            if (!request.auth.headerName.trim() || !request.auth.value) {
                throw new Error('Enter the API key name and value.');
            }

            headers.set(request.auth.headerName.trim(), request.auth.value);
        }

        return headers;
    }

    function buildRequestBody(request, headers) {
        if (['GET', 'HEAD'].includes(request.method)) {
            return undefined;
        }

        if (request.bodyType === 'none') {
            return undefined;
        }

        if (request.bodyType === 'json') {
            try {
                JSON.parse(request.bodyText);
            } catch {
                throw new Error('The JSON request body is not valid JSON.');
            }

            if (!headers.has('Content-Type')) {
                headers.set('Content-Type', 'application/json');
            }

            return request.bodyText;
        }

        if (request.bodyType === 'text') {
            if (!headers.has('Content-Type')) {
                headers.set('Content-Type', 'text/plain;charset=UTF-8');
            }

            return request.bodyText;
        }

        if (request.bodyType === 'urlencoded') {
            if (!headers.has('Content-Type')) {
                headers.set('Content-Type', 'application/x-www-form-urlencoded;charset=UTF-8');
            }

            return new URLSearchParams(request.bodyText);
        }

        if (request.bodyType === 'form') {
            const formData = new FormData();

            request.formFields
                .filter(row => row.enabled && row.key.trim())
                .forEach(row => {
                    if (row.type === 'file') {
                        const file = selectedFiles.get(row.id);

                        if (file) {
                            formData.append(row.key, file);
                        }
                    } else {
                        formData.append(row.key, row.value);
                    }
                });

            // Do not set Content-Type manually.
            // The browser must add the multipart boundary.
            headers.delete('Content-Type');

            return formData;
        }

        return undefined;
    }

    function renderResponseHeaders(headers) {
        const lines = [];

        headers.forEach((value, key) => {
            lines.push(`${key}: ${value}`);
        });

        elements.responseHeaders.textContent = lines.length
            ? lines.join('\n')
            : 'No response headers available.';
    }

    async function sendRequest() {
        if (isSending) {
            return;
        }

        const request = getActiveRequest();

        if (!request) {
            showMessage('Create a request first.', 'error');
            return;
        }

        if (!request.url.trim()) {
            showMessage('Enter a request URL.', 'error');
            elements.requestUrl.focus();
            return;
        }

        let url;
        let headers;
        let body;

        try {
            url = new URL(request.url.trim());

            if (!['http:', 'https:'].includes(url.protocol)) {
                throw new Error('Only HTTP and HTTPS URLs are supported.');
            }

            url = addParamsToUrl(url, request);
            headers = buildHeaders(request);
            body = buildRequestBody(request, headers);
        } catch (error) {
            showMessage(error.message || 'Please check the request settings.', 'error');
            return;
        }

        isSending = true;
        elements.sendRequestBtn.disabled = true;
        elements.sendRequestBtn.textContent = 'Sending...';

        showMessage('Sending request...', 'info');
        setResponseBody('Waiting for response...');
        elements.responseHeaders.textContent = 'Waiting for response...';

        const controller = new AbortController();

        const timeout = setTimeout(() => {
            controller.abort();
        }, REQUEST_TIMEOUT);

        const startTime = performance.now();

        try {
            const response = await fetch(url, {
                method: request.method,
                headers,
                body,
                signal: controller.signal,
                mode: 'cors',
                credentials: 'omit'
            });

            const duration = performance.now() - startTime;

            const contentType = response.headers.get('content-type') || '';
            let responseText = '';
            let responseSize = 0;

            if (
                /^(image\/|audio\/|video\/|application\/pdf|application\/octet-stream)/i.test(contentType)
            ) {
                const buffer = await response.arrayBuffer();

                responseSize = buffer.byteLength;
                responseText = `[Binary response]\n\nContent type: ${contentType}\nSize: ${formatBytes(responseSize)}`;
            } else {
                responseText = await response.text();
                responseSize = new TextEncoder().encode(responseText).length;

                if (responseText && /application\/json|\+json/i.test(contentType)) {
                    try {
                        responseText = JSON.stringify(JSON.parse(responseText), null, 2);
                    } catch {
                        // Keep the original response if it is not valid JSON.
                    }
                }
            }

            setResponseMeta(response.status, duration, responseSize);
            setResponseBody(responseText || '(Empty response body)');
            renderResponseHeaders(response.headers);

        } catch (error) {
            const duration = performance.now() - startTime;

            if (error.name === 'AbortError') {
                showMessage(`Request timed out after ${REQUEST_TIMEOUT / 1000} seconds.`, 'error');
                setResponseBody('The request was cancelled because it exceeded the timeout.');
            } else {
                showMessage('Request failed. Check the URL, network connection, and CORS settings.', 'error');

                setResponseBody(
                    `${error.message || 'Network error'}\n\n` +
                    'Possible causes:\n' +
                    '- The server is unavailable.\n' +
                    '- The URL is incorrect.\n' +
                    '- The server does not allow this origin through CORS.\n' +
                    '- The browser blocked the request.'
                );
            }

            elements.responseHeaders.textContent = 'No response headers available.';
        } finally {
            clearTimeout(timeout);

            isSending = false;
            elements.sendRequestBtn.disabled = false;
            elements.sendRequestBtn.textContent = 'Send Request';
        }
    }

    function switchResponseTab(tab) {
        const showBody = tab === 'body';

        elements.responseBodyTab.classList.toggle('active', showBody);
        elements.responseHeadersTab.classList.toggle('active', !showBody);

        elements.responseBodyTab.setAttribute('aria-selected', String(showBody));
        elements.responseHeadersTab.setAttribute('aria-selected', String(!showBody));

        elements.responseBody.hidden = !showBody;
        elements.responseHeaders.hidden = showBody;
    }

    function switchRequestTab(tab) {
        document.querySelectorAll('.api-tabs [data-tab]').forEach(button => {
            const active = button.dataset.tab === tab;

            button.classList.toggle('active', active);
            button.setAttribute('aria-selected', String(active));
            button.tabIndex = active ? 0 : -1;
        });

        document.querySelectorAll('.api-tab-panel').forEach(panel => {
            panel.hidden = panel.id !== `${tab}-panel`;
        });
    }


    function exportRequests() {
        if (!requests.length) {
            showMessage('There are no requests to export.', 'error');
            return;
        }

        const data = {
            version: 1,
            exportedAt: new Date().toISOString(),
            requests: getSafeRequests()
        };

        const blob = new Blob(
            [JSON.stringify(data, null, 2)],
            { type: 'application/json' }
        );

        const downloadUrl = URL.createObjectURL(blob);
        const link = document.createElement('a');

        link.href = downloadUrl;
        link.download = 'api-tester-requests.json';

        document.body.append(link);
        link.click();
        link.remove();

        URL.revokeObjectURL(downloadUrl);
    }

    function importRequests(file) {
        const reader = new FileReader();

        reader.onload = () => {
            try {
                const parsed = JSON.parse(reader.result);

                const imported = Array.isArray(parsed)
                    ? parsed
                    : parsed.requests;

                if (!Array.isArray(imported)) {
                    throw new Error('The selected file does not contain a request list.');
                }

                const normalized = imported.map(normalizeRequest);

                if (!normalized.length) {
                    throw new Error('No requests were found in the selected file.');
                }

                requests = [...requests, ...normalized];
                activeRequestId = normalized[0].id;

                renderRequestList();
                renderRequestEditor();
                saveToStorage();
                resetResponse();

                showMessage(`${normalized.length} request(s) imported successfully.`, 'success');
            } catch (error) {
                showMessage(error.message || 'Could not import this file.', 'error');
            }

            elements.importRequestsFile.value = '';
        };

        reader.onerror = () => {
            showMessage('Could not read the selected file.', 'error');
            elements.importRequestsFile.value = '';
        };

        reader.readAsText(file);
    }

    async function copyResponse() {
        if (!lastResponseText) {
            showMessage('There is no response to copy.', 'error');
            return;
        }

        try {
            await navigator.clipboard.writeText(lastResponseText);

            const originalText = elements.copyResponseBtn.textContent;
            elements.copyResponseBtn.textContent = 'Copied!';

            setTimeout(() => {
                elements.copyResponseBtn.textContent = originalText;
            }, 1500);
        } catch {
            showMessage('Could not copy the response. Check clipboard permissions.', 'error');
        }
    }

    function setupEventListeners() {
        elements.addRequestBtn.addEventListener('click', addRequest);

        elements.saveRequestsBtn.addEventListener('click', () => {
            if (saveToStorage()) {
                showMessage('Requests saved in this browser.', 'success');
            }
        });

        elements.exportRequestsBtn.addEventListener('click', exportRequests);

        elements.importRequestsBtn.addEventListener('click', () => {
            elements.importRequestsFile.click();
        });

        elements.importRequestsFile.addEventListener('change', event => {
            const file = event.target.files?.[0];

            if (file) {
                importRequests(file);
            }
        });

        elements.addParamBtn.addEventListener('click', () => addRowToRequest('param'));
        elements.addHeaderBtn.addEventListener('click', () => addRowToRequest('header'));
        elements.addFormFieldBtn.addEventListener('click', () => addRowToRequest('form'));

        elements.requestName.addEventListener('input', updateRequestName);

        elements.requestMethod.addEventListener('change', () => {
            const request = getActiveRequest();

            if (request) {
                request.method = elements.requestMethod.value;
                updateBodyMethodState();
                saveToStorage();
            }
        });

        elements.requestUrl.addEventListener('input', updateRequestFromEditor);
        elements.requestBody.addEventListener('input', updateRequestFromEditor);

        elements.bodyType.addEventListener('change', () => {
            const request = getActiveRequest();

            if (request) {
                request.bodyType = elements.bodyType.value;
                renderBodyFields();
                saveToStorage();
            }
        });

        elements.authType.addEventListener('change', () => {
            const request = getActiveRequest();

            if (request) {
                request.auth.type = elements.authType.value;
                renderAuthFields();
                saveToStorage();
            }
        });

        elements.authFields.addEventListener('input', updateAuthFromEvent);
        elements.authFields.addEventListener('change', updateAuthFromEvent);

        [elements.paramsList, elements.headersList, elements.formFieldsList].forEach(container => {
            container.addEventListener('input', updateRowFromEvent);
            container.addEventListener('change', updateRowFromEvent);
            container.addEventListener('click', removeRowFromEvent);
        });

        elements.sendRequestBtn.addEventListener('click', sendRequest);

        elements.copyResponseBtn.addEventListener('click', copyResponse);

        elements.responseBodyTab.addEventListener('click', () => switchResponseTab('body'));
        elements.responseHeadersTab.addEventListener('click', () => switchResponseTab('headers'));

        document.querySelectorAll('.api-tabs [data-tab]').forEach(button => {
            button.addEventListener('click', () => {
                switchRequestTab(button.dataset.tab);
            });
        });

        elements.requestUrl.addEventListener('keydown', event => {
            if (event.key === 'Enter') {
                sendRequest();
            }
        });
    }

    function initialize() {
        if (elements.currentYear) {
            elements.currentYear.textContent = new Date().getFullYear();
        }

        loadFromStorage();

        if (!requests.length) {
            const request = createRequest();
            requests.push(request);
            activeRequestId = request.id;
        }

        setupEventListeners();

        renderRequestList();
        renderRequestEditor();
        resetResponse();

        switchRequestTab('params');
        switchResponseTab('body');

        saveToStorage();
    }

    initialize();
})();
