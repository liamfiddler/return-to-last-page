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
	static '__#private@#instance': ReturnToLastPage | null;
	/**
	 * Static method to get the single instance.
	 * @param {string} [storageKey] - The key to use for localStorage.
	 * @returns {ReturnToLastPage}
	 */
	static getInstance(storageKey?: string): ReturnToLastPage;
	/**
	 * Creates an instance of ReturnToLastPage.
	 * @param {string} [storageKey] - The key to use for localStorage.
	 */
	constructor(storageKey?: string);
	/** @type {(data: LastVisitedData, dialog: HTMLDialogElement) => void} */
	beforeShow: (data: LastVisitedData, dialog: HTMLDialogElement) => void;
	/** @type {(data: LastVisitedData, dialog: HTMLDialogElement) => void} */
	onShow: (data: LastVisitedData, dialog: HTMLDialogElement) => void;
	/**
	 * Set the last visited data.
	 * @param {LastVisitedData} data
	 */
	set data(data: LastVisitedData);
	/**
	 * Get the last visited data.
	 * @returns {LastVisitedData|null}
	 */
	get data(): LastVisitedData | null;
	/**
	 * Update the last visited data.
	 */
	updateData(): void;
	/**
	 * Check if the user is returning to the site and should be prompted.
	 */
	maybeShowPrompt(): void;
	#private;
}
/**
 * Data structure stored in localStorage.
 */
export type LastVisitedData = {
	/**
	 * - The URL of the last visited page.
	 */
	url: string;
	/**
	 * - The title of the last visited page.
	 */
	title: string;
	/**
	 * - The timestamp when the page was visited.
	 */
	timestamp: number;
};
