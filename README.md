# Return To Last Page ↩️

> A zero-dependency, singleton utility to better user experience by remembering where they left off.

**Return To Last Page** is a lightweight JavaScript library that automatically tracks a user's last visited page on your site. When they return to the site and land on a different page, it politely prompts them if they'd like to return to where they were.

Perfect for documentation sites, long-form content, or web applications where users might accidentally close a tab or navigate away.

## Features ✨

- **Singleton Pattern**: Ensure only one instance runs per page.
- **Automatic Tracking**: Uses `localStorage` to persist state across sessions.
- **Smart Detection**: Only prompts when the user lands on a _different_ page than the one they left.
- **Customizable**: Hook into `beforeShow` and `onShow` events for custom behavior.
- **Zero Dependencies**: Pure Vanilla JS.
- **TypeScript Support**: Includes type definitions for better developer experience.
- **MIT License**: Free to use, modify, and distribute.

## Installation 📦

Install directly from GitHub via npm:

```sh
npm install --save liamfiddler/return-to-last-page
```

## Usage 🚀

### Basic Setup

Simply import the class and get the instance. It will automatically start tracking and showing the prompt when necessary.

```js
import ReturnToLastPage from 'return-to-last-page';

// Initialize and start tracking
const tracker = ReturnToLastPage.getInstance();
```

### Advanced Configuration

You can customize the storage key or hook into the lifecycle events to modify the dialog content or add analytics.

```js
import ReturnToLastPage from 'return-to-last-page';

// Initialize with a unique storage key
const tracker = ReturnToLastPage.getInstance('my-app-session');

// Customize the dialog content before it shows
tracker.beforeShow = (data, dialog) => {
	const p = dialog.querySelector('p');
	p.textContent = `Welcome back! You were reading "${data.title}". Return?`;

	// Add custom styling
	dialog.style.border = '2px solid #646cff';
};

// Add logging when shown
tracker.onShow = (data, dialog) => {
	console.log('Prompt displayed for url:', data.url);
};
```

### Styling

By default the dialog is not styled, so you will need to either a) import the default styles, and/or b) create/override with your own styles.

```css
/* Import the default styles from the package */
@import 'return-to-last-page/default.css';

/* And/or create/override with your own styles */
.return-to-last-page {
	border: 2px solid #646cff;
}
```

## API Reference 📚

### `ReturnToLastPage.getInstance(storageKey?)`

Returns the singleton instance of the class.

- **storageKey** _(optional)_: String. The key used in `localStorage`. Defaults to `'return-to-last-page'`.

### Instance Properties

| Property     | Type                     | Description                                                                           |
| :----------- | :----------------------- | :------------------------------------------------------------------------------------ |
| `beforeShow` | `function(data, dialog)` | Callback executed _before_ `dialog.show()` is called. Use this to modify DOM content. |
| `onShow`     | `function(data, dialog)` | Callback executed _after_ `dialog.show()` is called.                                  |
| `data`       | `object`                 | Getter/Setter for the raw storage object `{ url, title, timestamp }`.                 |

## How It Works 🔄

Here is the flow of how the library decides when to show the prompt:

```mermaid
flowchart TD
    Start([User Enters Site]) --> CheckStorage{Has stored data?}
    CheckStorage -- No --> StoreCurrent[Store current URL]
    CheckStorage -- Yes --> CompareURLs{Is stored URL pathname same as current URL pathname?}

    CompareURLs -- Yes --> StoreCurrent
    CompareURLs -- No --> ShowDialog[Show 'Return to Last Page' Dialog]

    ShowDialog --> UserAction{User Choice}
    UserAction -- Click 'Yes' --> Navigate[Navigate to stored URL]
    UserAction -- Click 'No' --> StoreCurrent

    StoreCurrent --> Listen[Listen for Page Changes/Unload]
    Listen --> UpdateStore[Update stored URL]
```
