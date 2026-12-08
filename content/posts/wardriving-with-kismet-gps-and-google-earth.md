---
title: "Wardriving with Kismet, GPS and Google Earth"
date: 2019-03-05
draft: false
slug: wardriving-with-kismet-gps-and-google-earth
toc: false
images:
  - "/wp-content/uploads/2019/03/3d-modern-wifi-router-black-background.jpg"
categories:
  - Linux
  - Security
tags:
  - alfa
  - globalsat
  - gpsd
  - hacking
  - kali
  - linux
  - Penetration Testing
  - wardriving
  - wireless
aliases:
  - "/posts/wardriving-with-kismet-gps-and-google-earth./"
  - "/posts/2019/03/wardriving-with-kismet-gps-and-google-earth/"
---

Wardriving was once a really popular sport, I myself loved mapping new areas with my trusty Orinco Gold Card. I’m not sure how popular it is these days but I thought I’d write this guide as I came across my GPS dongle and got set it up in Kali Rolling. I then processed the results and dumped them into a usable format which you can then import into Google Earth. As with all of my guides I hope at least one person finds it useful.


## The Hardware



This was all setup on a Lenovo thinkpad with the Kali Rolling distribution, I used the following Wireless and GPS adapters which I’ve also included an Amazon link just in case you wanted to purchase them.


## Wireless Adapter



I use an **Alfa AWUS036NHA** which has an Atheros AR9271 chipset and is well supported in Linux it also supports packet injection

 ![Alfa AWUS036NHA USB wireless adapter](/wp-content/uploads/2019/03/617wm7-itL._SL1500_-1.jpg)

**Amazon** – [LINK](https://www.amazon.co.uk/Network-AWUS036NHA-Adapter-150-Mbps-802-11b/dp/B004Y6MIXS/ref=sr_1_3?ie=UTF8&qid=1551723601&sr=8-3&keywords=alfa+awus036nh%EF%BB%BF)


## GPS Receiver


---


For the GPS side of things I chose to use the **GlobalSat BU-353-S4 receiver**. Purely because it’s well supported under Linux and Kismet.

 ![GlobalSat BU-353-S4 USB GPS receiver](/wp-content/uploads/2019/03/GlobalSat-BU353-S4_-1.jpg)

**Amazon **– [Link](https://www.amazon.co.uk/GlobalSat-BU-353-S4-Receiver-SiRF-Black/dp/B008200LHW/ref=sr_1_1?ie=UTF8&qid=1551724582&sr=8-1&keywords=globalsat+bu-353-s4+usb+gps+receiver%EF%BB%BF)

 
## Setting up the devices



There are some prerequisites we will need to install to get the GPS working which are not installed by default.


```
root@Hunter~# apt install gpsd gpsd-clients

```



Once we have those installed we’re pretty much good to go. Go ahead and plug in your GPS receiver and run the following. My device was located at **/dev/ttyUSB0** but yours maybe different so please check.


```
root@hunter~# gpsd -n -N -D 2 /dev/ttyUSB0
```


- **-n** Don’t wait for a client to connect before polling whatever GPS is associated with it. Some RS232 GPSes wait in a standby mode (drawing less power) when the host machine is not asserting DTR, and some cellphone and handheld embedded GPSes have similar behaviors. Accordingly, waiting for a watch request to open the device may save battery power. (This capability is rare in consumer-grade devices).
- **-N** Don’t daemonize; run in foreground. This switch is mainly useful for debugging.
- **-D 2** Set debug level. At debug levels 2 and above, gpsd reports incoming sentence and actions to standard error if gpsd is in the foreground (-N) or to syslog if in the background.

 ![](/wp-content/uploads/2019/03/GPS-KISMET-3.png)GPSD up and running with debugging level set to 2.

To check whether your GPS receiver has locked onto satellites we can use cpsg which is used to test clients for gpsd, run the following command in a new tab or terminal window


```
root@hunter~# cgps -s
```


- **-s** Be silent (don’t print raw gpsd data)

 ![](/wp-content/uploads/2019/03/GPS-KISMET-1.jpg)

Like above you should see some relavant details regarding your position, heading and speed. If you don’t see something like the above then something has gone wrong.

 
## On to Kismet



Ok, now that we know our GPS receiver is working fine from the above steps let’s launch Kismet and start collecting data.


```
root@hunter~# kismet

```


## Initial Steps



You will be asked a few questions when launching Kismet which are pretty straight forward.

 ![](/wp-content/uploads/2019/03/GPS-KISMET-5.png)

I was running my Kali instance as root so if you are too you can ignore this and hit OK.

 ![](/wp-content/uploads/2019/03/GPS-KISMET-6.png)

Select Yes here.

 ![](/wp-content/uploads/2019/03/GPS-KISMET-7.png)

You can either change these or leave them as default. Next you will see a console window which you can close. You will then be asked to add a source which will be the name of your Wireless Device in my case it was wlan1

 ![](/wp-content/uploads/2019/03/GPS-KISMET-8.png) ![](/wp-content/uploads/2019/03/GPS-KISMET-9.png)

Once you have entered the correct device name select “Add”

 
## Capturing



After the above steps you should now start seeing Kismet being populated with any Wireless SSID’s that it’s detected. Similar to the screenshot below. If it is then well done you’re successfully capturing wireless data.

 ![](/wp-content/uploads/2019/03/GPS-KISMET-10-1.png) 
## Handling the Data



GISKismet is a wireless recon visualisation tool to represent the data gathered using Kismet, we can use this tool to import our captured data and then export into a format which is usable with Google Earth so we can visualise our Wardrive. Let’s go ahead and issue our command.


```
root@hunter~# giskismet -x Kismet-(YOURFILE HERE).netxml

```



We use the **-x** switch to tell the tool we’re importing an XML file, ensure you enter your capture file with the **.netxml extension**.

 ![](/wp-content/uploads/2019/03/GPS-KISMET-11.png)

Now we’ve imported our captured data into GISKismet’s SQLite database we can now grab that data by performing a simple SQL query and exporting it into a KML file which is usable by Google Earth. Obviously name your ouput file anything you like.


```
root@hunter~# giskismet -q "SELECT * FROM wireless" -o YOURNEWFILE.kml
```


- **-q** Query
- **-o** Output file



So we now have our newly created .kml file which you can open using Google Earth and you should have similar results to the below screenshot.

 ![](/wp-content/uploads/2019/03/Wireless-Map-1024x822.png)

I Hope you found this guide quick, to the point and most of all helpful.
