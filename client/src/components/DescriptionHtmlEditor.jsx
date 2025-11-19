import React, { useState } from 'react';
import MonacoEditor from '@monaco-editor/react';
import ReactDOM from 'react-dom/client'; // React 18+
import * as Babel from '@babel/standalone'; // Babel for JSX transformation


const CodeEditor = () => {
  // Initialize the editor with default code
  const [code, setCode] = useState(`
  // Demo code: Modify and run it
  let TestFun = () => {
    return (
      <div>
        Hello, this is dynamic JSX!
      </div>
    );
  };

  TestFun();
  `);

  const [output, setOutput] = useState(""); // To store output or errors

  // Editor content change handler
  const handleEditorChange = (value) => {
    setCode(value);
  };

  // Run the code when the "Run Code" button is clicked
  const runCode = () => {
    try {
      // Use Babel to transpile JSX to JavaScript
      const transpiledCode = Babel.transform(code, {
        presets: ['react'], // Use React preset for JSX transformation
      }).code;

      // Dynamically create and execute the code
      const func = new Function('React', 'ReactDOM', `
        try {
          ${transpiledCode} // Execute the transpiled code

          // Dynamically render the JSX
          const rootElement = document.getElementById('output');
          if (rootElement) {
            const root = ReactDOM.createRoot(rootElement);
            root.render(TestFun()); // Render the result of TestFun()
          }
        } catch (err) {
          return \`Error: \${err.message}\`;
        }
      `);

      // Execute the function
      const result = func(React, ReactDOM);

      // If the result is an error message, show it; otherwise, show success
      if (typeof result === 'string') {
        setOutput(result);  // Show error message
      } else {
        setOutput('JSX Rendered Successfully');  // Rendered successfully
      }

    } catch (error) {
      setOutput(`Error: ${error.message}`);  // Display any errors during transpiling
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100vh' }}>
      <h1 style={{ textAlign: 'center' }}>Monaco Code Editor - JavaScript Demo</h1>

      {/* Monaco Editor for code editing */}
      <MonacoEditor
        height="70vh"
        language="javascript"
        value={code}
        onChange={handleEditorChange}
        theme="vs-dark"
        options={{
          selectOnLineNumbers: true,
          autoIndent: true,
          wordWrap: 'on',
          lineNumbers: 'on',
          scrollBeyondLastLine: false,
          minimap: { enabled: false },
        }}
      />

      {/* Run Code Button */}
      <button
        onClick={runCode}
        style={{
          marginTop: '20px',
          padding: '10px',
          fontSize: '16px',
          backgroundColor: '#4CAF50',
          color: '#fff',
          border: 'none',
          borderRadius: '5px',
          cursor: 'pointer',
        }}
      >
        Run Code
      </button>

      {/* Output Display */}
      <div
        id="output"
        style={{
          marginTop: '20px',
          padding: '10px',
          backgroundColor: '#f1f1f1',
          border: '1px solid #ddd',
          height: '200px',
          overflowY: 'scroll',
          fontFamily: 'monospace',
          whiteSpace: 'pre-wrap',
          wordWrap: 'break-word',
        }}
      >
        <strong>Output:</strong>
        <div>{output}</div> {/* Display the rendered JSX or error */}
      </div>
    </div>
  );
};

export default CodeEditor;
