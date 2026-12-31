
/**
 * Returns the greeting phrase HTML.
 * @param {string} phrase
 * @returns {string}
 */
function getGreetingPhrase(phrase) {
  return `<p class="greeting-phrase">${phrase}</p>`

}

/**
 * Returns the user name for the greeting phrase.
 * @param {string} name
 * @returns {string}
 */
function getUsernameForGreeting(name) {
  return `<p class="user-name">${name}</p>`
}
