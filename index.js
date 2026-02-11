// @ts-check

/**
 * @module return-to-last-page
 */

/**
 * Data structure stored in localStorage.
 * @typedef {Object} LastVisitedData
 * @property {string} url - The URL of the last visited page.
 * @property {string} title - The title of the last visited page.
 * @property {number} timestamp - The timestamp when the page was visited.
 */

/**
 * A class that allows you to save the last visited page and show a dialog to return to it.
 */
export default class ReturnToLastPage {
	/** @type {ReturnToLastPage|null} */
	// Private static property to hold the single instance
	static #instance = null;

	/** @type {string} */
	#storageKey = 'return-to-last-page';

	/** @type {(data: LastVisitedData, dialog: HTMLDialogElement) => void} */
	beforeShow = () => {};

	/** @type {(data: LastVisitedData, dialog: HTMLDialogElement) => void} */
	onShow = () => {};

	/**
	 * Creates an instance of ReturnToLastPage.
	 * @param {string} [storageKey] - The key to use for localStorage.
	 */
	constructor(storageKey) {
		if (ReturnToLastPage.#instance) {
			throw new Error('Use ReturnToLastPage.getInstance() instead of new.');
		}

		ReturnToLastPage.#instance = this;
		this.#storageKey = storageKey || this.#storageKey;
		this.#addEventListeners();
		this.maybeShowPrompt();
	}

	/**
	 * Static method to get the single instance.
	 * @param {string} [storageKey] - The key to use for localStorage.
	 * @returns {ReturnToLastPage}
	 */
	static getInstance(storageKey) {
		if (!ReturnToLastPage.#instance) {
			ReturnToLastPage.#instance = new ReturnToLastPage(storageKey);
		}

		return ReturnToLastPage.#instance;
	}

	/**
	 * Get the last visited data.
	 * @returns {LastVisitedData|null}
	 */
	get data() {
		const lastVisited = localStorage.getItem(this.#storageKey);
		if (!lastVisited) return null;
		return JSON.parse(lastVisited);
	}

	/**
	 * Set the last visited data.
	 * @param {LastVisitedData} data
	 */
	set data(data) {
		localStorage.setItem(this.#storageKey, JSON.stringify(data));
	}

	/**
	 * Update the last visited data.
	 */
	updateData() {
		this.data = {
			url: window.location.href,
			title: document.title,
			timestamp: Date.now(),
		};
	}

	/**
	 * Set up event listeners for saving state.
	 */
	#addEventListeners() {
		const save = () => this.updateData();

		window.addEventListener('beforeunload', save);
		window.addEventListener('blur', save);

		document.addEventListener('visibilitychange', () => {
			if (document.visibilityState === 'hidden') {
				save();
			}
		});
	}

	/**
	 * Check if the user is returning to the site and should be prompted.
	 */
	maybeShowPrompt() {
		const callbackFn = () => {
			if (this.data && this.data.url) {
				const lastUrl = new URL(this.data.url);
				const referrer = document.referrer;

				// Don't show the prompt if you arrived on this page from the same site
				if (referrer) {
					const referrerHost = new URL(referrer).hostname;
					if (referrerHost === lastUrl.hostname) {
						return;
					}
				}

				if (lastUrl.pathname !== window.location.pathname) {
					this.#showPrompt();
				}
			}
		};

		// Avoid blocking the browser
		if ('requestIdleCallback' in window) {
			requestIdleCallback(callbackFn, { timeout: 2000 });
		} else {
			requestAnimationFrame(callbackFn);
		}
	}

	/**
	 * Show the dialog.
	 */
	#showPrompt() {
		if (!this.data) return;

		// Create the dialog
		const dialog = document.createElement('dialog');
		dialog.classList.add('return-to-last-page');
		dialog.innerHTML = `
            <p>You were previously on another page. Do you want to pick up where you left off?</p>
            <form method="get" action="${this.data.url}">
                <button formmethod="dialog">No</button>
                <button>Yes</button>
            </form>
        `;
		document.body.appendChild(dialog);

		// Show the dialog
		this.beforeShow(this.data, dialog);
		dialog.show();
		this.onShow(this.data, dialog);
	}
}
