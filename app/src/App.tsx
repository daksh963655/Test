import React, { useState } from "react";
import { Provider } from "react-redux";
import { store } from "./store/store";
import { KanbanBoard } from "./kanban/KanbanBoard";
import { TreeView } from "./Tree";
import "./App.css";

function App() {
  const [activeTab, setActiveTab] = useState<"kanban" | "tree">("kanban");

  return (
    <Provider store={store}>
        <div className="max-w-7xl mx-auto">
          <div className="mb-6">
            <div className="border-b border-gray-200">
              <nav className="flex space-x-1">
                <button
                  onClick={() => setActiveTab("kanban")}
                  className={`
                    px-4 py-2 text-sm font-medium rounded-t-lg transition-all duration-200
                    ${
                      activeTab === "kanban"
                        ? "bg-white text-blue-600 border border-b-0 border-gray-200 border-b-transparent"
                        : "text-gray-500 hover:text-gray-700 hover:bg-gray-100"
                    }
                  `}
                >
                  <div className="flex items-center gap-2">
                    <span>Kanban Board</span>
                  </div>
                </button>
                <button
                  onClick={() => setActiveTab("tree")}
                  className={`
                    px-4 py-2 text-sm font-medium rounded-t-lg transition-all duration-200
                    ${
                      activeTab === "tree"
                        ? "bg-white text-blue-600 border border-b-0 border-gray-200 border-b-transparent"
                        : "text-gray-500 hover:text-gray-700 hover:bg-gray-100"
                    }
                  `}
                >
                  <div className="flex items-center gap-2">
                    <span>File Explorer</span>
                  </div>
                </button>
              </nav>
            </div>
          </div>

          <div>
            {activeTab === "kanban" ? (
              <div className="p-4 md:p-6">
                <KanbanBoard />
              </div>
            ) : (
              <div className="p-4 md:p-6">
                <TreeView />
              </div>
            )}
          </div>
        </div>
    </Provider>
  );
}

export default App;
