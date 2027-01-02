"""Correos del sistema con la imagen de Vincular Business, para pegar en Supabase → Authentication → Emails.  Uso: python3 tools/correos/armar.py
Tablas y estilos en línea: así se ven igual en Gmail, Outlook y el celular. La única imagen es el logo; si el correo la bloquea, queda el nombre escrito."""
import os
D=os.path.dirname(os.path.abspath(__file__))
def correo(pre,tit,txt,boton,pie):
    return f'''<!DOCTYPE html><html lang="es-AR"><body style="margin:0;padding:0;background:#f4f2ee">
<div style="display:none;max-height:0;overflow:hidden">{pre}</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f4f2ee;padding:28px 12px"><tr><td align="center">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;background:#ffffff;border-radius:18px;overflow:hidden;font-family:'Segoe UI',Roboto,Helvetica,Arial,sans-serif;color:#1c1b19">
<tr><td style="background:#0b0b0c;padding:22px 32px;border-bottom:4px solid #ff7a1a"><img src="https://www.vincularbusiness.com.ar/assets/logo-correo.png" width="45" height="36" alt="" style="vertical-align:middle;border:0;margin-right:12px"><span style="font-size:20px;font-weight:800;vertical-align:middle;color:#ffffff">Vincular <span style="color:#ff7a1a">Business</span></span></td></tr>
<tr><td style="padding:34px 32px 8px"><h1 style="margin:0 0 12px;font-size:24px;line-height:1.25">{tit}</h1><p style="margin:0 0 24px;font-size:16px;line-height:1.6;color:#4a4742">{txt}</p>
<table role="presentation" cellpadding="0" cellspacing="0"><tr><td style="background:#ff7a1a;border-radius:12px"><a href="{{{{ .ConfirmationURL }}}}" style="display:inline-block;padding:15px 30px;font-size:16px;font-weight:700;color:#140800;text-decoration:none">{boton}</a></td></tr></table>
<p style="margin:26px 0 6px;font-size:13px;color:#77736c">Si el botón no abre, copiá este enlace en tu navegador:</p><p style="margin:0 0 24px;font-size:12px;line-height:1.5;word-break:break-all"><a href="{{{{ .ConfirmationURL }}}}" style="color:#c2410c">{{{{ .ConfirmationURL }}}}</a></p></td></tr>
<tr><td style="padding:18px 32px 26px;border-top:1px solid #ece8e1;font-size:13px;line-height:1.6;color:#77736c">{pie}<br><br>Vincular Business · Salta, Argentina<br><a href="https://vincularbusiness.com.ar" style="color:#c2410c">vincularbusiness.com.ar</a> · WhatsApp 387 448-4132</td></tr>
</table></td></tr></table></body></html>'''
T={'confirmar':('Confirmá tu correo para entrar a tu sistema',correo('Un toque y tu cuenta queda lista.','Confirmá tu correo','Recibimos el alta de <b>{{ .Email }}</b>. Confirmá que es tuyo y entrá a tu sistema.','Confirmar y entrar','Si no creaste esta cuenta, no hagas nada: sin confirmar no se activa.')),
   'recuperar':('Elegí tu clave nueva',correo('Pediste cambiar tu clave.','Elegí tu clave nueva','Pediste recuperar el ingreso de <b>{{ .Email }}</b>. Después de elegir la clave te vamos a pedir tu <b>código de recuperación</b>, el que guardaste al crear la cuenta.','Elegir mi clave nueva','Si no lo pediste, no hagas nada: tu clave sigue siendo la misma. Nunca te vamos a pedir tu clave por correo ni por WhatsApp.'))}
for k,(a,h) in T.items(): open(f'{D}/{k}.html','w',encoding='utf8').write(h);print(k,'· asunto:',a)
