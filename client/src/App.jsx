import React from "react";
import { useState } from "react";
import { useEffect } from "react";

const App = () => {
  const URL = "http://192.168.0.109:4000";
  const [directoryItems, setDirectoryItems] = useState([]);
  const [progress, setProgress] = useState(0);
  const [renamingFile, setRenamingFile] = useState(null); // filename being renamed
  const [newFilename, setNewFilename] = useState("");

  async function getDirectoryItems() {
    const response = await fetch(URL);
    const data = await response.json();
    setDirectoryItems(data);
  }
  useEffect(() => {
    getDirectoryItems();
  }, []);
  async function uploadFile(e) {
    const file = e.target.files[0];
    const xhr = new XMLHttpRequest();
    xhr.open("POST", URL, true);
    xhr.setRequestHeader("filename", file.name);
    xhr.addEventListener("load", () => {
      getDirectoryItems();
    });
    xhr.upload.addEventListener("progress", (e) => {
      const totalProgress = (e.loaded / e.total) * 100;
      setProgress(totalProgress.toFixed(2));
    });
    xhr.send(file);
  }

  async function handleDelete(filename) {
    const response = await fetch(URL, {
      method: "DELETE",
      body: filename,
    });
    const data = await response.text();
    console.log(data);
    getDirectoryItems();
  }
  function renameFile(oldFilename) {
    setRenamingFile(oldFilename);
    setNewFilename(oldFilename);
  }
  async function saveRename() {
    const response = await fetch(URL, {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        oldFilename: renamingFile,
        newFilename,
      }),
    });

    const data = await response.text();
    console.log(data);

    setRenamingFile(null);
    setNewFilename("");
    getDirectoryItems();
  }

  return (
    <div>
      <h1 className="text-2xl mb-6">My Files</h1>
      <div className="flex flex-col gap-3">
        <input
          className="border border-black w-fit"
          type="file"
          onChange={uploadFile}
        />
        <p className="mt-1 mb-5">Progress:- {progress}</p>
      </div>

      {directoryItems.map((item) => (
        <div key={item} className="flex gap-4 mb-3">
          {renamingFile === item ? (
            <input
              className="border border-black w-fit"
              type="text"
              onChange={(e) => setNewFilename(e.target.value)}
              value={newFilename}
            />
          ) : (
            <div>{item}</div>
          )}

          <div className="flex gap-4">
            <a className="text-blue-300" href={`${URL}/${item}?action=open`}>
              Open
            </a>
            <a
              className="text-green-500"
              href={`${URL}/${item}?action=download`}
            >
              Download
            </a>
            {renamingFile === item ? (
              <a
                onClick={saveRename}
                className="text-yellow-500 cursor-pointer"
              >
                Save
              </a>
            ) : (
              <a
                onClick={() => renameFile(item)}
                className="text-yellow-500 cursor-pointer"
              >
                Rename
              </a>
            )}
            <a
              onClick={() => handleDelete(item)}
              className="text-red-600 cursor-pointer"
            >
              Delete
            </a>
          </div>
        </div>
      ))}
    </div>
  );
};

export default App;
