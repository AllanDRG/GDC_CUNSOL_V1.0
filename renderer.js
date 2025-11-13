const fs = require('fs');
const path = require('path');
const PizZip = require('pizzip');
const Docxtemplater = require('docxtemplater');
const { dialog } = require('@electron/remote');

function formatDate(dateString) {
    if (!dateString) return '';
    try {
        const [year, month, day] = dateString.split('-');
        if (!year || !month || !day) return dateString;
        return `${day}/${month}/${year}`;
    } catch (e) { return dateString; }
}

window.addEventListener('DOMContentLoaded', () => {
    const form = document.getElementById('contract-form');
    const statusMessage = document.getElementById('status-message');
    const submitBtn = document.getElementById('btn-generar'); // Referencia al botón

    form.addEventListener('submit', async (event) => { // async para manejar tiempos mejor
        event.preventDefault();
        
        // 1. Feedback Visual: Iniciando
        statusMessage.textContent = '';
        statusMessage.className = '';
        submitBtn.disabled = true;
        submitBtn.textContent = "GENERANDO...";
        
        // Pequeña pausa para que la UI se actualice antes de bloquear el hilo
        await new Promise(r => setTimeout(r, 100));

        try {
            const data = {
                // Datos Generales
                nombre: document.getElementById('nombre').value,
                puesto: document.getElementById('puesto').value,
                salario_mensual: document.getElementById('salario_mensual').value,
                bono_mensual: document.getElementById('bono_mensual').value,
                fecha_inicio: formatDate(document.getElementById('fecha_inicio').value),
                fecha_fin: formatDate(document.getElementById('fecha_fin').value),
                cui_dpi: document.getElementById('cui_dpi').value,
                no_de_horas: document.getElementById('no_de_horas').value,
                horario: document.getElementById('horario').value,
                clasificacion: document.getElementById('clasificacion').value,
                registro_personal: document.getElementById('registro_personal').value,
                plaza: document.getElementById('plaza').value,
                partida_presupuestal: document.getElementById('partida_presupuestal').value,
                carrera: document.getElementById('carrera').value,
                
                // Campos opcionales (solo se guardan por si acaso, no se usan en plantilla)
                curso: document.getElementById('curso').value,
                seccion: document.getElementById('seccion').value,
                ciclo: document.getElementById('ciclo').value,
                
                // Campos Clave para la plantilla
                atribuciones_completas: document.getElementById('atribuciones_especificas').value,
                encabezado_superior: document.getElementById('encabezado_superior').value
            };

            const templatePath = path.join(__dirname, 'templates', 'plantilla_base.docx');
            const content = fs.readFileSync(templatePath, 'binary');
            const zip = new PizZip(content);
            const doc = new Docxtemplater(zip, { paragraphLoop: true, linebreaks: true });

            doc.setData(data);
            doc.render();

            const buf = doc.getZip().generate({ type: 'nodebuffer', compression: 'DEFLATE' });

            const result = await dialog.showSaveDialog({
                title: 'Guardar Contrato',
                defaultPath: `Contrato_${data.nombre.replace(/ /g, '_')}.docx`,
                filters: [{ name: 'Documento de Word', extensions: ['docx'] }]
            });

            if (!result.canceled && result.filePath) {
                fs.writeFileSync(result.filePath, buf);
                statusMessage.textContent = '¡Contrato generado con éxito!';
                statusMessage.className = 'success';
                statusMessage.classList.add('visible');
            }

        } catch (error) {
            console.error(error);
            statusMessage.textContent = `Error: ${error.message}`;
            statusMessage.className = 'error';
            statusMessage.classList.add('visible');
        } finally {
            // Restaurar botón
            submitBtn.disabled = false;
            submitBtn.textContent = "GENERAR CONTRATO .DOCX";
        }
    });
});