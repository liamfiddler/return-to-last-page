// @ts-check

/**
 * @fileoverview
 * @module ReturnToLastPage
 * @description A class that allows you to save the last visited page and show a toast dialog to return to it.
 */

/**
 * Data structure stored in localStorage.
 * @typedef {Object} LastVisitedData
 * @property {string} url - The URL of the last visited page.
 * @property {string} title - The title of the last visited page.
 * @property {number} timestamp - The timestamp when the page was visited.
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
	 * @param {string?} storageKey - The key to use for localStorage.
	 */
	constructor(storageKey) {
		if (ReturnToLastPage.#instance) {
			throw new Error('Use ReturnToLastPage.getInstance() instead of new.');
		}

		ReturnToLastPage.#instance = this;
		this.#storageKey = storageKey || this.#storageKey;
		this.#addEventListeners();
		this.checkUrl();
	}

	/**
	 * Static method to get the single instance.
	 * @param {string?} storageKey - The key to use for localStorage.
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
	checkUrl() {
		// Run asynchronously to not block rendering
		setTimeout(() => {
			if (this.data && this.data.url) {
				const lastUrl = new URL(this.data.url);

				if (lastUrl.pathname !== window.location.pathname) {
					this.#showPrompt();
				}
			}
		}, 0);
	}

	/**
	 * Show the toast dialog.
	 */
	#showPrompt() {
		if (!this.data) return;

		// Create the dialog
		const dialog = document.createElement('dialog');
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
