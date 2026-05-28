import { generateJSON } from '@tiptap/html';
import StarterKit from '@tiptap/starter-kit';
import Bold from '@tiptap/extension-bold';

const html = `<ul><li><p><strong style="font-weight: 700;">Core Electronics &amp; Hardware</strong><br>Analog &amp; Digital Electronics, Circuit Diagrams, PCB Basics, Sensors &amp; Actuators</p></li></ul>`;

const CustomBold = Bold.extend({
    renderHTML({ HTMLAttributes }) {
        return ['strong', Object.assign({}, HTMLAttributes, { style: 'font-weight: 700;' }), 0];
    },
});

const json = generateJSON(html, [
    StarterKit.configure({ bold: false }),
    CustomBold,
]);

console.log(JSON.stringify(json, null, 2));
