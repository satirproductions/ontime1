/*eslint-env browser*/
/**
 * Minimal OnTime WebSocket client for WordPress integration
 * Connected to your OnTime server
 */

// WebSocket URL pointing to your server
const userProvidedSocketUrl = "wss://a4b94a46.murweb.ca:4001/ws";

connectSocket();

let reconnectTimeout;
const reconnectInterval = 1000;
let reconnectAttempts = 0;

/**
 * Connects to the websocket server
 * @param {string} socketUrl
 */
function connectSocket(socketUrl = userProvidedSocketUrl) {
  const websocket = new WebSocket(socketUrl);

  websocket.onopen = () => {
    clearTimeout(reconnectTimeout);
    reconnectAttempts = 0;
    console.warn('WebSocket connected');
  };

  websocket.onclose = () => {
    console.warn('WebSocket disconnected');
    reconnectTimeout = setTimeout(() => {
      console.warn(`WebSocket: attempting reconnect ${reconnectAttempts}`);
      if (websocket && websocket.readyState === WebSocket.CLOSED) {
        reconnectAttempts += 1;
        connectSocket();
      }
    }, reconnectInterval);
  };

  websocket.onerror = (error) => {
    console.error('WebSocket error:', error);
  };

  websocket.onmessage = (event) => {
    const { tag, payload } = JSON.parse(event.data);

    if (tag === 'runtime-data') {
      handleOntimePayload(payload);
    }
  };
}

let localData = {};
/**
 * Handles the ontime payload updates
 * @param {object} payload
 */
function handleOntimePayload(payload) {
  localData = { ...localData, ...payload };

  if ('clock' in payload) updateDOM('clock', formatTimer(payload.clock));
  if ('timer' in payload) updateDOM('timer', formatObject(payload.timer));
  if ('rundown' in payload) updateDOM('rundown', formatObject(payload.rundown));
  if ('offset' in payload) updateDOM('offset', formatObject(payload.offset));
  if ('eventNow' in payload) updateDOM('eventNow', formatObject(payload.eventNow));
  if ('eventNext' in payload) updateDOM('eventNext', formatObject(payload.eventNext));
  if ('eventFlag' in payload) updateDOM('eventFlag', formatObject(payload.eventFlag));
  if ('groupNow' in payload) updateDOM('groupNow', formatObject(payload.groupNow));
  if ('message' in payload) updateDOM('message', formatObject(payload.message));
  if ('auxtimer1' in payload) updateDOM('auxtimer1', formatObject(payload.auxtimer1));
  if ('auxtimer2' in payload) updateDOM('auxtimer2', formatObject(payload.auxtimer2));
  if ('auxtimer3' in payload) updateDOM('auxtimer3', formatObject(payload.auxtimer3));
}

/**
 * Updates the DOM with a given payload
 * @param {string} field
 * @param {object} payload
 */
function updateDOM(field, payload) {
  const domElement = document.getElementById(field);
  if (domElement) {
    domElement.innerText = payload;
  }
}

// Time constants
const millisToSeconds = 1000;
const millisToMinutes = 1000 * 60;
const millisToHours = 1000 * 60 * 60;

/**
 * Format a timer value into hh:mm:ss
 * @param {number} number
 * @returns {string}
 */
function formatTimer(number) {
  if (number == null) {
    return '--:--:--';
  }
  const millis = Math.abs(number);
  const isNegative = number < 0;
  return `${isNegative ? '-' : ''}${leftPad(millis / millisToHours)}:${leftPad(
    (millis % millisToHours) / millisToMinutes,
  )}:${leftPad((millis % millisToMinutes) / millisToSeconds)}`;

  function leftPad(val) {
    return Math.floor(val).toString().padStart(2, '0');
  }
}

/**
 * Stringify object nicely
 * @param {object} data
 * @returns {string}
 */
function formatObject(data) {
  return JSON.stringify(data, null, 2);
}
