import type { TerminalData } from "~/shared/types";

const terminal: TerminalData[] = [
  {
    id: "about",
    title: "about",
    type: "folder",
    children: [
      {
        id: "about-me",
        title: "intro.txt",
        type: "file",
        content: (
          <div className="py-1">
            <div>
              Hi, this is Jaiprakash. I am an Electronics & Communication
              Engineering student who learns by exploring and experimenting.
            </div>
          </div>
        )
      },
      {
        id: "about-interests",
        title: "interests.txt",
        type: "file",
        content: "IoT / Networking / Creative Design / Technical Writing / Problem Solving"
      },
      {
        id: "about-who-cares",
        title: "who-cares.txt",
        type: "file",
        content:
          "I'm open to collaborations and always excited to discuss new projects, creative ideas, or engineering solutions."
      },
      {
        id: "about-contact",
        title: "contact.txt",
        type: "file",
        content: (
          <ul className="list-disc ml-6">
            <li>
              Email:{" "}
              <a
                className="text-blue-300"
                href="mailto:jaiprakashpartha@gmail.com"
                target="_blank"
                rel="noreferrer"
              >
                jaiprakashpartha@gmail.com
              </a>
            </li>
            <li>
              Github:{" "}
              <a
                className="text-blue-300"
                href="https://github.com/elvanparthasarathy"
                target="_blank"
                rel="noreferrer"
              >
                @elvanparthasarathy
              </a>
            </li>
            <li>
              Linkedin:{" "}
              <a
                className="text-blue-300"
                href="https://linkedin.com/in/jaiprakashpartha"
                target="_blank"
                rel="noreferrer"
              >
                jaiprakashpartha
              </a>
            </li>
            <li>
              Phone:{" "}
              <a
                className="text-blue-300"
                href="tel:+919345128797"
              >
                +91 93451 28797
              </a>
            </li>
          </ul>
        )
      }
    ]
  },
  {
    id: "about-dream",
    title: "my-dream.cpp",
    type: "file",
    content: (
      <div className="py-1">
        <div>
          <span className="text-yellow-400">while</span>(
          <span className="text-blue-400">curious</span>) <span>{"{"}</span>
        </div>
        <div>
          <span className="text-blue-400 ml-9">ideas</span>
          <span className="text-yellow-400">++</span>;
        </div>
        <div>
          <span>{"}"}</span>
        </div>
      </div>
    )
  }
];

export default terminal;
